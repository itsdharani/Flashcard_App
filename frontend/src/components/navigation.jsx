import { Link } from "react-router-dom";
import "../css/nav.css"
import "../css/myFlashcards.css"
import *as AiIcons from "react-icons/ai";
import { SidebarData } from './SidebarData'
import { IconContext } from 'react-icons';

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