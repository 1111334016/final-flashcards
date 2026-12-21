import { Link } from 'react-router-dom'
import TopBar from '../../components/TopBar.jsx'

export default function BrowseHome() {
  return (
    <>
      <TopBar title="閱覽" />
      <main className="page browse-home">
        <Link to="/browse/phrases" className="card big-button">
          片語
        </Link>
        <Link to="/browse/readings" className="card big-button">
          閱讀
        </Link>
      </main>
    </>
  )
}
