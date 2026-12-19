const test = require('tape')
const { tokenize, constructTree, StreamTokenizer } = require('../..')
const { TOKEN_TEXT, TOKEN_CLOSE_TAG } = require('../../lib/constants/token-types')
const { NODE_TEXT } = require('../../lib/constants/ast-nodes')

test('Title treats embedded tags as text', (t) => {
  const { tokens } = tokenize('<title>test<img></title><p>after</p>')
  const { ast } = constructTree(tokens)
  const [title, paragraph] = ast.content.children

  t.deepEqual(title.content.children.map(node => node.nodeType), [NODE_TEXT])
  t.deepEqual(title.content.children[0].content.value, {
    type: TOKEN_TEXT,
    content: 'test<img>',
    startPosition: 7,
    endPosition: 15
  })
  t.equal(paragraph.content.name, 'p')
  t.end()
})

test('Textarea only ends at its own closing tag', (t) => {
  const { tokens } = tokenize('<TeXtArEa id="x"><!--a--></title></textareaX><</TEXTAREA >')
  const { ast } = constructTree(tokens)
  const textarea = ast.content.children[0]

  t.deepEqual(textarea.content.children.map(node => node.nodeType), [NODE_TEXT])
  t.equal(tokens[tokens.length - 2].content, '<!--a--></title></textareaX><')
  t.deepEqual(textarea.content.close, {
    type: TOKEN_CLOSE_TAG,
    content: '</TEXTAREA >',
    startPosition: 46,
    endPosition: 57
  })
  t.end()
})

test('Stream tokenizer preserves RCDATA across chunks', (t) => {
  const stream = new StreamTokenizer()
  const tokens = []

  stream.on('data', chunk => tokens.push(...chunk))
  stream.on('end', () => {
    t.deepEqual(tokens.slice(2), [
      { type: TOKEN_TEXT, content: '<b></title>', startPosition: 10, endPosition: 20 },
      { type: TOKEN_CLOSE_TAG, content: '</TeXtArEa >', startPosition: 21, endPosition: 32 }
    ])
    t.end()
  })

  for (const char of '<textarea><b></title></TeXtArEa >') {
    stream.write(char)
  }
  stream.end()
})

test('Incomplete closing tag at EOF remains part of the text', (t) => {
  const { tokens } = tokenize('<textarea>abc</tex')

  t.deepEqual(tokens.slice(2), [
    { type: TOKEN_TEXT, content: 'abc</tex', startPosition: 10, endPosition: 17 }
  ])
  t.end()
})

test('An empty title can close with a line break before the bracket', (t) => {
  const { tokens } = tokenize('<title></title\r\n>')
  const { ast } = constructTree(tokens)
  const title = ast.content.children[0]

  t.equal(title.content.children, undefined)
  t.equal(title.content.close.content, '</title\r\n>')
  t.end()
})
