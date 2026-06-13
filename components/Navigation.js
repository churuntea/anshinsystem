import Link from 'next/link';
import './Navigation.css';

export default function Navigation() {
  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link href="/" className="navbar-logo">
          安信不動產管理系統
        </Link>
        <ul className="nav-menu">
          <li className="nav-item">
            <Link href="/" className="nav-links">
              案件總覽
            </Link>
          </li>
          <li className="nav-item">
            <Link href="/customers" className="nav-links">
              客戶管理
            </Link>
          </li>
          <li className="nav-item">
            <Link href="/agents" className="nav-links">
              同仁管理
            </Link>
          </li>
          <li className="nav-item">
            <Link href="/cases/new" className="nav-links btn-primary">
              + 新增案件
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
}
