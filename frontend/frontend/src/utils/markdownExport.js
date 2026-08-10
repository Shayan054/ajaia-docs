// Converts the editor's TipTap/ProseMirror JSON into a Markdown string.
// Mirrors fileImport.js's textToDocJSON in reverse: both only need to
// understand the same small vocabulary the editor actually produces
// (paragraph, heading[1,2], bulletList/orderedList > listItem, and the
// bold/italic/underline marks available in the toolbar).

const MAX_HEADING_LEVEL = 2

function escapeInline(text) {
  // Backslash first, so escaping the other characters doesn't double up.
  return text.replace(/\\/g, '\\\\').replace(/([*_`[\]])/g, '\\$1')
}

// Guards against a line that would otherwise start with a character Markdown
// treats as block syntax (e.g. a paragraph whose text literally starts with
// "# " or "- "), which would be misread as a heading/list by other tools.
function escapeLineStart(line) {
  return line.replace(/^(\s*)([#>-]|\d+[.)])/, '$1\\$2')
}

function renderTextNode(node) {
  const escaped = escapeInline(node.text || '')
  if (!escaped) return ''

  const marks = new Set((node.marks || []).map((m) => m.type))
  let text = escaped
  if (marks.has('bold') && marks.has('italic')) {
    text = `***${text}***`
  } else if (marks.has('bold')) {
    text = `**${text}**`
  } else if (marks.has('italic')) {
    text = `*${text}*`
  }
  if (marks.has('underline')) {
    text = `<u>${text}</u>`
  }
  return text
}

function renderInline(nodes) {
  if (!nodes || nodes.length === 0) return ''
  return nodes.map((node) => (node.type === 'text' ? renderTextNode(node) : '')).join('')
}

function headingPrefix(node) {
  const level = Math.min(Math.max(Number(node.attrs?.level) || 1, 1), MAX_HEADING_LEVEL)
  return '#'.repeat(level)
}

// Renders one block-level node into an array of markdown lines (a node can
// span multiple lines once nested lists are involved).
function renderBlock(node, depth) {
  switch (node.type) {
    case 'paragraph': {
      const text = renderInline(node.content)
      return text ? [escapeLineStart(text)] : ['']
    }
    case 'heading': {
      const text = renderInline(node.content)
      return [text ? `${headingPrefix(node)} ${text}` : headingPrefix(node)]
    }
    case 'bulletList':
      return renderList(node, false, depth)
    case 'orderedList':
      return renderList(node, true, depth)
    default:
      // Anything outside the editor's own vocabulary (e.g. a stray
      // hardBreak) is safely dropped rather than crashing the export.
      return []
  }
}

function renderList(listNode, ordered, depth) {
  const items = listNode.content || []
  const indent = '  '.repeat(depth)
  const startAt = Number(listNode.attrs?.start) || 1
  const lines = []

  items.forEach((item, index) => {
    const marker = ordered ? `${startAt + index}.` : '-'
    const blocks = item.content || []
    let wroteMarkerLine = false

    // Reasonable handling of nested content: the item's first paragraph
    // shares the marker's line; any further paragraphs or a nested list
    // (Tab-indented in the editor) are rendered indented beneath it.
    for (const block of blocks) {
      const blockLines = renderBlock(block, depth + 1)
      const isNestedList = block.type === 'bulletList' || block.type === 'orderedList'

      if (isNestedList) {
        lines.push(...blockLines)
      } else if (!wroteMarkerLine) {
        lines.push(`${indent}${marker} ${blockLines[0] || ''}`.trimEnd())
        blockLines.slice(1).forEach((line) => lines.push(`${indent}  ${line}`))
        wroteMarkerLine = true
      } else {
        blockLines.forEach((line) => lines.push(`${indent}  ${line}`))
      }
    }

    if (!wroteMarkerLine) {
      lines.push(`${indent}${marker}`)
    }
  })

  return lines
}

export function documentToMarkdown(docJson) {
  const topLevelNodes = docJson?.content || []
  const blocks = []

  for (const node of topLevelNodes) {
    const lines = renderBlock(node, 0)
    const block = lines.join('\n')
    // An empty paragraph (blank line in the editor) is safe but shouldn't
    // pile up as extra blank blocks between real content.
    if (node.type === 'paragraph' && !block) continue
    blocks.push(block)
  }

  return `${blocks.join('\n\n').trim()}\n`
}

function sanitizeFilename(title) {
  const base = (title || 'Untitled Document').trim() || 'Untitled Document'
  const cleaned = base
    .replace(/[\\/:*?"<>|]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
  return `${cleaned || 'Untitled Document'}.md`
}

// Builds the .md file and triggers a browser download - no backend request.
export function exportDocumentAsMarkdown(doc) {
  const markdown = documentToMarkdown(doc.content)
  const filename = sanitizeFilename(doc.title)

  const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
