interface Props {
  text?: string
  fullscreen?: boolean
}

export default function LoadingSpinner({ text, fullscreen }: Props) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 ${
        fullscreen ? 'h-screen' : 'py-10'
      }`}
    >
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-primary" />
      {text && <p className="font-body text-sm text-gray-500">{text}</p>}
    </div>
  )
}
