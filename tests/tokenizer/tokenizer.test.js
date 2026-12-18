const fs = require('fs')
const test = require('tape')

const tokenize = require('../../lib/tokenize')
const {
  TOKEN_OPEN_TAG_START,
  TOKEN_OPEN_TAG_END,
  TOKEN_TEXT,
  TOKEN_CLOSE_TAG
} = require('../../lib/constants/token-types')
const getDiff = require('../test-helpers').getDiff

const testCases = {
  'Opening and closing text': {
    input: fs.readFileSync(require.resolve('./stubs/inputs/opening-closing-text.html'), 'utf8'),
    output: require('./stubs/outputs/opening-closing-text')
  },
  'Nested tags': {
    input: fs.readFileSync(require.resolve('./stubs/inputs/nested-tags.html'), 'utf8'),
    output: require('./stubs/outputs/nested-tags')
  },
  'Custom elements': {
    input: fs.readFileSync(require.resolve('./stubs/inputs/custom-elements.html'), 'utf8'),
    output: require('./stubs/outputs/custom-elements')
  },
  'Script elements': {
    input: fs.readFileSync(require.resolve('./stubs/inputs/script-elements.html'), 'utf8'),
    output: require('./stubs/outputs/script-elements')
  },
  'Script elements with attributes': {
    input: fs.readFileSync(require.resolve('./stubs/inputs/script-elements-attributes.html'), 'utf8'),
    output: require('./stubs/outputs/script-elements-attributes')
  },
  'Attributes (quotes)': {
    input: fs.readFileSync(require.resolve('./stubs/inputs/attributes-quote.html'), 'utf8'),
    output: require('./stubs/outputs/attributes-quote')
  },
  'Attributes (apostrophes)': {
    input: fs.readFileSync(require.resolve('./stubs/inputs/attributes-apostrophe.html'), 'utf8'),
    output: require('./stubs/outputs/attributes-apostrophe')
  },
  'Attributes (bare)': {
    input: fs.readFileSync(require.resolve('./stubs/inputs/attributes-bare.html'), 'utf8'),
    output: require('./stubs/outputs/attributes-bare')
  },
  'Attributes (empty)': {
    input: fs.readFileSync(require.resolve('./stubs/inputs/attributes-empty.html'), 'utf8'),
    output: require('./stubs/outputs/attributes-empty')
  },
  'Doctype': {
    input: fs.readFileSync(require.resolve('./stubs/inputs/doctypes.html'), 'utf8'),
    output: require('./stubs/outputs/doctypes')
  },
  'Comments': {
    input: fs.readFileSync(require.resolve('./stubs/inputs/comments.html'), 'utf8'),
    output: require('./stubs/outputs/comments')
  },
  'Style elements': {
    input: fs.readFileSync(require.resolve('./stubs/inputs/style-elements.html'), 'utf8'),
    output: require('./stubs/outputs/style-elements')
  },
  'Style elements with attributes': {
    input: fs.readFileSync(require.resolve('./stubs/inputs/style-elements-attributes.html'), 'utf8'),
    output: require('./stubs/outputs/style-elements-attributes')
  },
  'Different registers of Tags': {
    input: fs.readFileSync(require.resolve('./stubs/inputs/tags-register.html'), 'utf8'),
    output: require('./stubs/outputs/tags-register')
  }
}

test('Tokenizer', (t) => {
  Object.keys(testCases).forEach((testCaseKey) => {
    const testCase = testCases[testCaseKey]
    const { tokens } = tokenize(testCase.input)

    const diff = getDiff(testCase.output, tokens)

    t.equal(diff, undefined, testCaseKey)
  })

  t.end()
})

test('A less-than sign followed by a digit stays in text', (t) => {
  const expected = [
    { type: TOKEN_OPEN_TAG_START, content: '<div', startPosition: 0, endPosition: 3 },
    { type: TOKEN_OPEN_TAG_END, content: '>', startPosition: 4, endPosition: 4 },
    { type: TOKEN_TEXT, content: '1<2', startPosition: 5, endPosition: 7 },
    { type: TOKEN_CLOSE_TAG, content: '</div>', startPosition: 8, endPosition: 13 }
  ]

  t.deepEqual(tokenize('<div>1<2</div>').tokens, expected, 'single chunk')

  const first = tokenize('<div>1<', undefined, { isFinalChunk: false })
  const last = tokenize('2</div>', first.state)

  t.deepEqual(first.tokens.concat(last.tokens), expected, 'split after the less-than sign')
  t.end()
})

