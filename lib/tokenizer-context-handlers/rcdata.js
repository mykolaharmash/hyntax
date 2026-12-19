const { calculateTokenCharactersRange } = require('../helpers')
const { TOKEN_TEXT, TOKEN_CLOSE_TAG } = require('../constants/token-types')
const { DATA_CONTEXT, RCDATA_CONTEXT } = require('../constants/tokenizer-contexts')

function emitText (state, tokens, keepBuffer) {
  const content = state.accumulatedContent + (keepBuffer ? state.decisionBuffer : '')

  if (content.length !== 0) {
    const range = calculateTokenCharactersRange(state, { keepBuffer })

    tokens.push({
      type: TOKEN_TEXT,
      content,
      startPosition: range.startPosition,
      endPosition: range.endPosition
    })
  }
}

function closingTag (state, tokens) {
  emitText(state, tokens, false)
  tokens.push({
    type: TOKEN_CLOSE_TAG,
    content: state.decisionBuffer,
    startPosition: state.caretPosition - state.decisionBuffer.length + 1,
    endPosition: state.caretPosition
  })

  state.accumulatedContent = ''
  state.decisionBuffer = ''
  state.contextParams[RCDATA_CONTEXT] = undefined
  state.currentContext = DATA_CONTEXT
  state.caretPosition++
}

function parseSyntax (chars, state, tokens) {
  const endTag = '</' + state.contextParams[RCDATA_CONTEXT].tagName
  const index = chars.length - 1
  const char = chars[index]

  if (index >= endTag.length && char === '>') {
    return closingTag(state, tokens)
  }

  // Buffer only a matching end tag prefix and any trailing HTML whitespace.
  const matches = index < endTag.length
    ? char.toLowerCase() === endTag[index]
    : /[ \t\n\f\r]/.test(char)

  if (!matches) {
    // A second '<' can start a new candidate, as in '<</title>'.
    if (char === '<') {
      state.accumulatedContent += chars.slice(0, -1)
      state.decisionBuffer = '<'
    } else {
      state.accumulatedContent += chars
      state.decisionBuffer = ''
    }
  }

  state.caretPosition++
}

function handleContentEnd (state, tokens) {
  emitText(state, tokens, true)
}

module.exports = {
  parseSyntax,
  handleContentEnd
}
