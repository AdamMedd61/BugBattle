import { Fragment, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { Check, Loader2, Moon, Play, Plus, Sun, X } from 'lucide-react'
import type { EditorFileTab, EditorTheme } from '../types/challenge'

interface CodeEditorProps {
  files: EditorFileTab[]
  activeFileId: string
  theme: EditorTheme
  isRunning: boolean
  isSubmitting: boolean
  onSelectFile: (fileId: string) => void
  onChangeFileContent: (fileId: string, content: string) => void
  onAddFile: () => void
  onCloseFile: (fileId: string) => void
  onToggleTheme: (theme: EditorTheme) => void
  onRun: () => void
  onSubmit: () => void
}

type TokenKind =
  | 'keyword'
  | 'function'
  | 'number'
  | 'string'
  | 'comment'
  | 'plain'

interface Token {
  kind: TokenKind
  value: string
}

const JS_KEYWORDS = new Set([
  'function',
  'const',
  'let',
  'var',
  'for',
  'while',
  'do',
  'if',
  'else',
  'return',
  'switch',
  'case',
  'break',
  'continue',
  'default',
  'true',
  'false',
  'null',
  'undefined',
  'new',
  'class',
  'export',
  'import',
  'from',
  'of',
  'in',
  'def',
  'elif',
  'pass',
])

function tokenizeLine(line: string): Token[] {
  const tokens: Token[] = []
  const regex =
    /(\/\/.*$|#.*$|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|\b\d+(?:\.\d+)?\b|\b[A-Za-z_$][A-Za-z0-9_$]*\b(?=\s*\()|\b[A-Za-z_$][A-Za-z0-9_$]*\b)/g

  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ kind: 'plain', value: line.slice(lastIndex, match.index) })
    }

    const text = match[0]
    let kind: TokenKind = 'plain'

    if (text.startsWith('//') || text.startsWith('#')) {
      kind = 'comment'
    } else if (
      text.startsWith("'") ||
      text.startsWith('"') ||
      text.startsWith('`')
    ) {
      kind = 'string'
    } else if (/^\d/.test(text)) {
      kind = 'number'
    } else if (JS_KEYWORDS.has(text)) {
      kind = 'keyword'
    } else {
      const nextChar = line[match.index + text.length]
      if (nextChar === '(') {
        kind = 'function'
      }
    }

    tokens.push({ kind, value: text })
    lastIndex = match.index + text.length
  }

  if (lastIndex < line.length) {
    tokens.push({ kind: 'plain', value: line.slice(lastIndex) })
  }

  return tokens
}

function tokenClassName(kind: TokenKind, theme: EditorTheme): string {
  if (theme === 'light') {
    switch (kind) {
      case 'keyword':
        return 'text-violet-700 font-medium'
      case 'function':
        return 'text-blue-600 font-medium'
      case 'number':
        return 'text-amber-600'
      case 'string':
        return 'text-emerald-700'
      case 'comment':
        return 'text-slate-400 italic'
      default:
        return 'text-slate-800'
    }
  }

  switch (kind) {
    case 'keyword':
      return 'text-[#C084FC]'
    case 'function':
      return 'text-[#60A5FA]'
    case 'number':
      return 'text-[#FB923C]'
    case 'string':
      return 'text-[#34D399]'
    case 'comment':
      return 'text-slate-500 italic'
    default:
      return 'text-slate-100'
  }
}

export function CodeEditor({
  files,
  activeFileId,
  theme,
  isRunning,
  isSubmitting,
  onSelectFile,
  onChangeFileContent,
  onAddFile,
  onCloseFile,
  onToggleTheme,
  onRun,
  onSubmit,
}: CodeEditorProps) {
  const activeFile =
    files.find((file) => file.id === activeFileId) ?? files[0]
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const highlightRef = useRef<HTMLPreElement>(null)
  const gutterRef = useRef<HTMLDivElement>(null)
  const [activeLine, setActiveLine] = useState(1)

  const lines = activeFile ? activeFile.content.split('\n') : ['']
  const isBusy = isRunning || isSubmitting
  const isLight = theme === 'light'

  const syncScroll = () => {
    const ta = textareaRef.current
    if (!ta) return
    if (highlightRef.current) {
      highlightRef.current.scrollTop = ta.scrollTop
      highlightRef.current.scrollLeft = ta.scrollLeft
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = ta.scrollTop
    }
  }

  const updateCursorLine = () => {
    const ta = textareaRef.current
    if (!ta) return
    const textBefore = ta.value.slice(0, ta.selectionStart)
    setActiveLine(textBefore.split('\n').length)
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (!activeFile) return

    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault()
      if (!isBusy) onRun()
      return
    }

    const ta = e.currentTarget
    const { selectionStart, selectionEnd, value } = ta

    if (e.key === 'Tab') {
      e.preventDefault()
      if (e.shiftKey) {
        const lineStart = value.lastIndexOf('\n', selectionStart - 1) + 1
        if (value.slice(lineStart, lineStart + 2) === '  ') {
          const updated =
            value.slice(0, lineStart) + value.slice(lineStart + 2)
          onChangeFileContent(activeFile.id, updated)
          requestAnimationFrame(() => {
            ta.selectionStart = Math.max(lineStart, selectionStart - 2)
            ta.selectionEnd = Math.max(lineStart, selectionEnd - 2)
          })
        }
      } else {
        const updated =
          value.slice(0, selectionStart) + '  ' + value.slice(selectionEnd)
        onChangeFileContent(activeFile.id, updated)
        requestAnimationFrame(() => {
          ta.selectionStart = selectionStart + 2
          ta.selectionEnd = selectionStart + 2
        })
      }
      return
    }

    if (e.key === 'Enter') {
      e.preventDefault()
      const lineStart = value.lastIndexOf('\n', selectionStart - 1) + 1
      const currentLine = value.slice(lineStart, selectionStart)
      const indentMatch = currentLine.match(/^(\s*)/)
      const baseIndent = indentMatch ? indentMatch[1] : ''
      const extraIndent = currentLine.trimEnd().endsWith('{') ? '  ' : ''
      const insertion = `\n${baseIndent}${extraIndent}`

      const updated =
        value.slice(0, selectionStart) + insertion + value.slice(selectionEnd)
      onChangeFileContent(activeFile.id, updated)
      requestAnimationFrame(() => {
        const nextPos = selectionStart + insertion.length
        ta.selectionStart = nextPos
        ta.selectionEnd = nextPos
        updateCursorLine()
      })
    }
  }

  return (
    <section className="flex flex-col gap-3">
      {/* Editor Card */}
      <div
        data-editor-card="true"
        className={`overflow-hidden rounded-xl border transition-colors duration-150 ${
          isLight
            ? 'border-zinc-200 bg-white'
            : 'border-white/[0.07] bg-[#11141B]'
        }`}
      >
        {/* File Tabs + Theme Toggle Bar */}
        <div
          className={`flex items-center justify-between gap-2 border-b px-3 py-2 ${
            isLight
              ? 'border-zinc-200 bg-zinc-50'
              : 'border-white/[0.07] bg-[#0D1017]'
          }`}
        >
          <div className="flex min-w-0 items-center gap-1 overflow-x-auto">
            {files.map((file) => {
              const isActive = file.id === activeFile?.id
              return (
                <div
                  key={file.id}
                  className={`group flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                    isActive
                      ? isLight
                        ? 'bg-white text-zinc-900 ring-1 ring-zinc-200'
                        : 'bg-white/[0.08] text-zinc-100'
                      : isLight
                        ? 'text-zinc-500 hover:text-zinc-800'
                        : 'text-zinc-500 hover:bg-white/[0.04] hover:text-zinc-300'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectFile(file.id)}
                    className="font-mono-code"
                  >
                    {file.filename}
                  </button>

                  {files.length > 1 && file.id !== 'main-js' && (
                    <button
                      type="button"
                      onClick={() => onCloseFile(file.id)}
                      aria-label={`Close ${file.filename}`}
                      className="rounded p-0.5 opacity-60 transition hover:bg-white/10 hover:opacity-100"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              )
            })}

            <button
              type="button"
              onClick={onAddFile}
              title="Add scratch file"
              aria-label="Add new file tab"
              className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition ${
                isLight
                  ? 'text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-900'
                  : 'text-zinc-500 hover:bg-white/[0.06] hover:text-zinc-200'
              }`}
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Sun / Moon Editor Theme Toggle */}
          <div
            role="group"
            aria-label="Editor Theme"
            className={`flex shrink-0 items-center gap-0.5 rounded-md border p-0.5 ${
              isLight
                ? 'border-zinc-200 bg-white'
                : 'border-white/[0.08] bg-[#0B0D12]'
            }`}
          >
            <button
              type="button"
              onClick={() => onToggleTheme('light')}
              aria-label="Light editor theme"
              aria-pressed={isLight}
              className={`rounded p-1 transition ${
                isLight
                  ? 'bg-zinc-100 text-zinc-900'
                  : 'text-zinc-500 hover:text-zinc-200'
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onToggleTheme('dark')}
              aria-label="Dark editor theme"
              aria-pressed={!isLight}
              className={`rounded p-1 transition ${
                !isLight
                  ? 'bg-white/[0.08] text-zinc-100'
                  : 'text-zinc-400 hover:text-zinc-800'
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Code Area with Line Numbers + Syntax Highlighting */}
        <div
          className={`relative flex h-[290px] sm:h-[310px] ${
            isLight ? 'bg-white' : 'bg-[#0B0D12]'
          }`}
        >
          {/* Line Numbers Gutter */}
          <div
            ref={gutterRef}
            aria-hidden="true"
            className={`font-mono-code w-11 shrink-0 select-none overflow-hidden border-r py-4 pr-3 text-right text-[13px] leading-[1.65] ${
              isLight
                ? 'border-zinc-200 bg-zinc-50 text-zinc-400'
                : 'border-white/[0.05] bg-[#0D1017] text-zinc-600'
            }`}
          >
            {lines.map((_, idx) => {
              const lineNum = idx + 1
              const isCurrent = lineNum === activeLine
              return (
                <div
                  key={lineNum}
                  className={
                    isCurrent
                      ? isLight
                        ? 'font-medium text-zinc-700'
                        : 'font-medium text-zinc-300'
                      : undefined
                  }
                >
                  {lineNum}
                </div>
              )
            })}
          </div>

          {/* Synchronized Syntax Highlight Layer + Transparent Editable Textarea */}
          <div className="relative min-w-0 flex-1 overflow-hidden">
            <pre
              ref={highlightRef}
              aria-hidden="true"
              className="font-mono-code pointer-events-none absolute inset-0 m-0 overflow-hidden whitespace-pre p-4 text-[13px] leading-[1.65]"
            >
              {lines.map((line, lineIdx) => {
                const lineTokens = tokenizeLine(line)
                return (
                  <div key={lineIdx} className="min-h-[21.45px]">
                    {lineTokens.length === 0 ? (
                      '\u200B'
                    ) : (
                      lineTokens.map((token, tokenIdx) => (
                        <Fragment key={tokenIdx}>
                          <span className={tokenClassName(token.kind, theme)}>
                            {token.value}
                          </span>
                        </Fragment>
                      ))
                    )}
                  </div>
                )
              })}
            </pre>

            <textarea
              ref={textareaRef}
              aria-label={`Code editor for ${activeFile?.filename ?? 'solution'}`}
              value={activeFile?.content ?? ''}
              onChange={(e) => {
                if (activeFile) {
                  onChangeFileContent(activeFile.id, e.target.value)
                  updateCursorLine()
                }
              }}
              onScroll={syncScroll}
              onKeyDown={handleKeyDown}
              onClick={updateCursorLine}
              onKeyUp={updateCursorLine}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              className={`font-mono-code relative z-10 h-full w-full resize-none border-0 bg-transparent p-4 text-[13px] leading-[1.65] text-transparent outline-none ${
                isLight ? 'caret-zinc-900' : 'caret-[#7C5CFF]'
              }`}
              style={{ WebkitTextFillColor: 'transparent' }}
            />
          </div>
        </div>
      </div>

      {/* Action Buttons Row: Run & Submit */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
        <button
          type="button"
          disabled={isBusy}
          onClick={onRun}
          className="btn-secondary inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-5"
        >
          {isRunning ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin text-zinc-400" />
              <span>Running...</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" />
              <span>Run</span>
            </>
          )}
        </button>

        <button
          type="button"
          disabled={isBusy}
          onClick={onSubmit}
          className="btn-primary inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-7"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Submitting...</span>
            </>
          ) : (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>Submit</span>
            </>
          )}
        </button>
      </div>
    </section>
  )
}
