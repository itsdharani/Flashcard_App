import { Link } from "react-router-dom";
import "../css/nav.css"
import "../css/myFlashcards.css"
import *as AiIcons from "react-icons/ai";
import { SidebarData } from './SidebarData'
import { IconContext } from 'react-icons';

// Navigation builds correct paths depending on auth state. If logged in,
// prefix routes with /login so sidebar links target protected routes (e.g. /login/my).

function Navigation({ iconcolor, sidebar, onClose }) {
    return (
        <> 
        <IconContext.Provider value={{ color: iconcolor }}>
            <nav className={sidebar ? 'nav-menu active' : 'nav-menu'}>
                <ul className='nav-menu-items' onClick={onClose}>
                    <li className='navbar-toggle'>
                        <Link to="#" className='menu-bars'>
                            <AiIcons.AiOutlineClose />
                        </Link>
                    </li>
                    {(() => {
                        const user = JSON.parse(localStorage.getItem('user'));
                        const isLoggedIn = Boolean(user && user._id);
                        const prefix = isLoggedIn ? '/app' : '';

                        // hide Home link when logged in per request
                        const items = SidebarData.filter(item => !(isLoggedIn && item.title === 'Home'));

                        return items.map((item, index) => {
                            const link = item.path === '/' ? '/' : `${prefix}${item.path}`;
                            return (
                                <li key={index} className={item.cName}>
                                    <Link to={link}>
                                        {item.icon}
                                        <span>{item.title}</span>
                                    </Link>
                                </li>
                            );
                        });
                    })()}
                </ul>
            </nav>
        </IconContext.Provider>
        </>
    );
}

export default Navigation;