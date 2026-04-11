from typing import List
from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter
import io
from PyPDF2 import PdfReader
import csv
import pytesseract
from pdf2image import convert_from_bytes
import cv2
import numpy as np
from dotenv import load_dotenv
import os
load_dotenv()
pytesseract.pytesseract.tesseract_cmd = os.getenv("TESSERACT_PATH")

text_splitter = RecursiveCharacterTextSplitter(
    chunk_size=800,
    chunk_overlap=150,
    separators=["\n\n", "\n", ".", " ", ""]
)


def process_txt(
    file_bytes:bytes,
    metadata:dict
)->List[Document]:
  
  text=file_bytes.decode("utf-8")

  if not text.strip():
    raise ValueError("text file is empty")
  
  chunks=text_splitter.split_text(text)

  # Add page number for txt files (single page)
  return [
    Document(
      page_content=chunk,
      metadata={**metadata, "page": 1}
    )
    for chunk in chunks
  ]

_blip_processor = None
_blip_model = None

def get_blip_models():
    global _blip_processor, _blip_model
    if _blip_processor is None or _blip_model is None:
        import logging
        logging.info("Loading BLIP image captioning model...")
        from transformers import BlipProcessor, BlipForConditionalGeneration
        _blip_processor = BlipProcessor.from_pretrained("Salesforce/blip-image-captioning-base")
        _blip_model = BlipForConditionalGeneration.from_pretrained("Salesforce/blip-image-captioning-base")
    return _blip_processor, _blip_model

def process_pdf_images(file_bytes: bytes, metadata: dict) -> List[Document]:
    documents = []
    try:
        import fitz
        from PIL import Image
        
        doc = fitz.open(stream=file_bytes, filetype="pdf")
        
        has_images = any(page.get_images(full=True) for page in doc)
        if not has_images:
            return documents
            
        processor, model = get_blip_models()
        
        for page_num, page in enumerate(doc):
            for img in page.get_images(full=True):
                xref = img[0]
                base_image = doc.extract_image(xref)
                image_bytes = base_image["image"]
                
                image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
                inputs = processor(image, return_tensors="pt")
                out = model.generate(**inputs)
                caption = processor.decode(out[0], skip_special_tokens=True)
                
                if caption.strip():
                    documents.append(
                        Document(
                            page_content=f"Diagram description: {caption}",
                            metadata={**metadata, "page": page_num + 1, "type": "image"}
                        )
                    )
    except Exception as e:
        import logging
        logging.error(f"Failed PDF Image Processing: {e}")
        
    return documents

def process_pdf(
    file_bytes:bytes,
    metadata:dict
)->List[Document]:
  
  reader=PdfReader(io.BytesIO(file_bytes))
  documents = []

  for page_num, page in enumerate(reader.pages, start=1):
    page_text=page.extract_text()
    if page_text:
      chunks=text_splitter.split_text(page_text)
      for chunk in chunks:
        documents.append(
          Document(
            page_content=chunk,
            metadata={**metadata, "page": page_num}
          )
        )

  # Extract embedded images and diagrams into text
  try:
      image_docs = process_pdf_images(file_bytes, metadata)
      documents.extend(image_docs)
  except Exception:
      pass

  if not documents:
    raise ValueError("pdf file contains no extractable text or images")
  
  return documents
  

def process_csv(
    file_bytes:bytes,
    metadata:dict
)->List[Document]:
  
  decoded=file_bytes.decode("utf-8")
  reader=csv.reader(io.StringIO(decoded))

  rows=[]

  for row in reader:
    rows.append(",".join(row))
  
  if not rows:
    raise ValueError("csv file is empty")
  
  text="\n".join(rows)

  chunks=text_splitter.split_text(text)

  # Add page number for csv files (single page)
  return [
    Document(
      page_content=chunk,
      metadata={**metadata, "page": 1}
    )
    for chunk in chunks
  ]

def process_handwritten_pdf(file_bytes: bytes, metadata: dict):

    images = convert_from_bytes(
        file_bytes,
        poppler_path=r"C:\Program Files\poppler-24.02.0\Library\bin"
    )

    documents = []

    for page_num, img in enumerate(images, start=1):

        img = np.array(img)

        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

        thresh = cv2.threshold(
            gray, 150, 255, cv2.THRESH_BINARY
        )[1]

        text = pytesseract.image_to_string(thresh)

        if text.strip():
            chunks = text_splitter.split_text(text)
            for chunk in chunks:
                documents.append(
                    Document(
                        page_content=chunk,
                        metadata={**metadata, "page": page_num}
                    )
                )

    return documents