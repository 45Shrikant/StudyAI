/**
 * Format AI response text into structured HTML.
 * Ported from the original ai_chat.js formatAIResponse logic.
 */
export function formatAIResponse(text) {
  const sourcesMatch = text.match(/\*\*Sources:\*\*([\s\S]*?)$/);
  let mainContent = text;
  let sourcesContent = '';

  if (sourcesMatch) {
    mainContent = text.substring(0, sourcesMatch.index).trim();
    sourcesContent = sourcesMatch[1].trim();
  }

  let html = formatMainContent(mainContent);
  if (sourcesContent) {
    html += formatSources(sourcesContent);
  }
  return html;
}

function formatMainContent(text) {
  const lines = text.split('\n');
  let html = '';
  let inBulletList = false;
  let inNumberedList = false;

  for (let line of lines) {
    line = line.trim();

    if (line === '') {
      if (inBulletList) { html += '</ul>'; inBulletList = false; }
      if (inNumberedList) { html += '</ol>'; inNumberedList = false; }
      continue;
    }

    if (line.match(/^\*\*[^*]+\*\*$/)) {
      if (inBulletList) { html += '</ul>'; inBulletList = false; }
      if (inNumberedList) { html += '</ol>'; inNumberedList = false; }
      html += `<div class="section-heading">${line.replace(/\*\*/g, '')}</div>`;
      continue;
    }

    const numberedHeadingMatch = line.match(/^(\d+\.)\s*\*\*([^*]+)\*\*/);
    if (numberedHeadingMatch) {
      if (inBulletList) { html += '</ul>'; inBulletList = false; }
      if (inNumberedList) { html += '</ol>'; inNumberedList = false; }
      html += `<div class="sub-heading">${numberedHeadingMatch[1]} ${numberedHeadingMatch[2]}</div>`;
      continue;
    }

    const bulletMatch = line.match(/^[-•]\s+(.+)$/);
    if (bulletMatch) {
      if (inNumberedList) { html += '</ol>'; inNumberedList = false; }
      if (!inBulletList) { html += '<ul class="bullet-list">'; inBulletList = true; }
      html += `<li class="bullet-item">${formatInlineStyles(bulletMatch[1])}</li>`;
      continue;
    }

    const subBulletMatch = line.match(/^\s{2,}[-•]\s+(.+)$/);
    if (subBulletMatch) {
      if (!inBulletList) { html += '<ul class="bullet-list">'; inBulletList = true; }
      html += `<li class="sub-bullet-item">${formatInlineStyles(subBulletMatch[1])}</li>`;
      continue;
    }

    const numberedMatch = line.match(/^(\d+\.)\s+(.+)$/);
    if (numberedMatch) {
      if (inBulletList) { html += '</ul>'; inBulletList = false; }
      if (!inNumberedList) { html += '<ol class="numbered-list">'; inNumberedList = true; }
      html += `<li class="numbered-item">${formatInlineStyles(numberedMatch[2])}</li>`;
      continue;
    }

    if (line.startsWith('**Example:**') || line.startsWith('Example:')) {
      if (inBulletList) { html += '</ul>'; inBulletList = false; }
      if (inNumberedList) { html += '</ol>'; inNumberedList = false; }
      html += `<div class="example-block">${line.replace(/\*\*/g, '')}</div>`;
      continue;
    }

    if (line.startsWith('**Note:**') || line.startsWith('Note:')) {
      if (inBulletList) { html += '</ul>'; inBulletList = false; }
      if (inNumberedList) { html += '</ol>'; inNumberedList = false; }
      html += `<div class="note-text">${formatInlineStyles(line.replace(/\*\*Note:\*\*/g, 'Note:'))}</div>`;
      continue;
    }

    if (inBulletList) { html += '</ul>'; inBulletList = false; }
    if (inNumberedList) { html += '</ol>'; inNumberedList = false; }
    html += `<p>${formatInlineStyles(line)}</p>`;
  }

  if (inBulletList) html += '</ul>';
  if (inNumberedList) html += '</ol>';
  return html;
}

function formatSources(sourcesText) {
  let html = '<div class="sources-section"><div class="sources-heading">Sources</div><ul class="sources-list">';
  for (let line of sourcesText.split('\n')) {
    line = line.trim();
    if (line.startsWith('-')) {
      html += `<li class="source-item">${formatInlineStyles(line.substring(1).trim())}</li>`;
    }
  }
  html += '</ul></div>';
  return html;
}

export function formatInlineStyles(text) {
  return text.replace(/\*\*([^*]+)\*\*/g, '<span class="bold-text">$1</span>');
}

export function formatResponsePreview(text) {
  let preview = text;
  const srcIdx = preview.indexOf('**Sources:**');
  if (srcIdx !== -1) preview = preview.substring(0, srcIdx).trim();
  preview = preview.replace(/\*\*([^*]+)\*\*/g, '<span class="bold-text">$1</span>');
  const lines = preview.split('\n');
  let html = '';
  for (let line of lines) {
    line = line.trim();
    if (!line) continue;
    if (line.match(/^<span class="bold-text">[^<]+<\/span>$/)) {
      html += `<div class="section-heading">${line.replace(/<\/?span[^>]*>/g, '')}</div>`;
    } else {
      html += `${line}<br>`;
    }
  }
  return html;
}
