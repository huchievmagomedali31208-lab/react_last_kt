import ui from '../App.module.css'

interface StatusProps {
  error?: string
  retry?: () => void
}

export default function Status({ error, retry }: StatusProps) {
  if (!error) return <p className={ui.status} role="status">Загрузка…</p>
  return (
    <div className={ui.status} role="alert">
      <p className={ui.error}>{error}</p>
      {retry && <button className={ui.outline} onClick={retry}>Повторить</button>}
    </div>
  )
}
