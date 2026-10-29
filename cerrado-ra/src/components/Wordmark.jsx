export default function Wordmark({ className }) {
  return (
    <span className={className ? `wordmark ${className}` : 'wordmark'}>
      Cer<span className="wordmark__ra">RA</span>do
    </span>
  )
}
