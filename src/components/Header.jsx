import { NavLink } from 'react-router'
import logo from '../assets/book-club-illustration.png'
import './Header.css'

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/reading-list', label: 'Reading List' },
  { to: '/past-reads', label: 'Past Reads' },
  { to: '/book-picker', label: 'Book Picker' },
]

export default function Header() {
  return (
    <header className="bookclub-header">
      <div className="bookclub-header__inner">
        <NavLink to="/" className="bookclub-header__brand">
          <img className="bookclub-header__image" src={logo} alt="" width="64" height="64" />
          <span>Colleague Book Club</span>
        </NavLink>
        <nav className="bookclub-header__nav" aria-label="Book club">
          {LINKS.map(({ to, label }) => (
            <NavLink key={to} to={to} end className="bookclub-header__link">
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  )
}
