import NameForm from '../components/NameForm.jsx'
import { useAuth } from '../contexts/AuthContext.jsx'

export default function SetupNamePage() {
  const { saveName } = useAuth()
  return (
    <main className="page welcome">
      <h1>設定名稱</h1>
      <NameForm onSave={saveName} />
    </main>
  )
}
