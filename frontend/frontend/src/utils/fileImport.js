const SUPPORTED_EXTENSIONS = ['txt', 'md']
const MAX_FILE_SIZE = 2 * 1024 * 1024 // 2MB is generous for plain text/markdown

function getExtension(filename) {
  const dot = filename.lastIndexOf('.')
  return dot === -1 ? '' : filename.slice(dot + 1).toLowerCase()
}

function titleFromFilename(filename) {
  const dot = filename.lastIndexOf('.')
  const base = dot === -1 ? filename : filename.slice(0, dot)
  return base.trim() || 'Untitled Document'
}

function cleanInline(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/`(.*?)`/g, '$1')
    .trim()
}

function paragraphNode(text) {
  const cleaned = cleanInline(text)
  return cleaned ? { type: 'paragraph', content: [{ type: 'text', text: cleaned }] } : { type: 'paragraph' }
}

// Lightweight line-based conversion, not a full Markdown parser: headings,
// bullet/ordered list lines, and blank-line-separated paragraphs are enough
// to preserve the useful structure of an imported note without the
// complexity of a real Markdown AST.
function textToDocJSON(text, isMarkdown) {
  const lines = text.replace(/\r\n/g, '\n').split('\n')
  const nodes = []
  let currentList = null

  const flushList = () => {
    if (!currentList) return
    nodes.push({
      type: currentList.type,
      content: currentList.items.map((item) => ({
        type: 'listItem',
        content: [paragraphNode(item)],
      })),
    })
    currentList = null
  }

  for (const rawLine of lines) {
    const line = rawLine.trim()

    if (!line) {
      flushList()
      continue
    }

    if (isMarkdown) {
      const heading = line.match(/^(#{1,6})\s+(.*)/)
      if (heading) {
        flushList()
        const level = Math.min(heading[1].length, 2)
        nodes.push({ type: 'heading', attrs: { level }, content: [{ type: 'text', text: cleanInline(heading[2]) }] })
        continue
      }

      const bullet = line.match(/^[-*]\s+(.*)/)
      if (bullet) {
        if (!currentList || currentList.type !== 'bulletList') {
          flushList()
          currentList = { type: 'bulletList', items: [] }
        }
        currentList.items.push(bullet[1])
        continue
      }

      const ordered = line.match(/^\d+[.)]\s+(.*)/)
      if (ordered) {
        if (!currentList || currentList.type !== 'orderedList') {
          flushList()
          currentList = { type: 'orderedList', items: [] }
        }
        currentList.items.push(ordered[1])
        continue
      }
    }

    flushList()
    nodes.push(paragraphNode(line))
  }
  flushList()

  return { type: 'doc', content: nodes.length > 0 ? nodes : [{ type: 'paragraph' }] }
}

export class FileImportError extends Error {}

export async function importFile(file) {
  const extension = getExtension(file.name)
  if (!SUPPORTED_EXTENSIONS.includes(extension)) {
    throw new FileImportError('Unsupported file type. Supported files: TXT and Markdown (.txt, .md).')
  }
  if (file.size > MAX_FILE_SIZE) {
    throw new FileImportError('That file is too large. The import limit is 2MB.')
  }

  const text = await file.text()
  if (!text.trim()) {
    throw new FileImportError('That file is empty — nothing to import.')
  }

  return {
    title: titleFromFilename(file.name),
    content: textToDocJSON(text, extension === 'md'),
  }
}
