import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { ChevronDown, UserRound, Mail, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import './ProfileMenu.css';
import Login from '../../pages/Login';

function ProfileMenu() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef(null);

    const profileImage = user?.profileImage || user?.avtar || user?.image || "";
    const usernameInitial = user?.username?.charAt(0)?.toUpperCase() || "U";

    useEffect(() => {
        if (!isOpen) return;

        const handleOutsideClick = (event) => {
            if (
                menuRef.current &&
                !menuRef.current.contains(event.target)
            ) {
                setIsOpen(false);
            }
        };

        const handleEscape = (event) => {
            if (event.key === "Escape") {
                setIsOpen(false);
            }
        };

        document.addEventListener("mousedown", handleOutsideClick);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
            document.removeEventListener("keydown", handleEscape);
        };
    }, [isOpen]);

    const handleLogout = async () => {
        try {
            await logout();
        } catch (error) {
            console.error("Logout failed:", error);
        }
    };

    return (
        <div className="profile-menu" ref={menuRef}>
            <button
                type="button"
                className="profile-trigger"
                onClick={() => {
                    if (!user) {
                        navigate("/login");
                        return;
                    }
                    setIsOpen((prev) => !prev);
                }}
                aria-label={user ? "Open profile menu" : "Login"}
                aria-expanded={user ? isOpen : false}
            >
                {user ? (
                    <>
                        <span className="profile-header-avatar">
                            {profileImage ? (
                                <img src={profileImage} alt="Profile" />
                            ) : (
                                usernameInitial
                            )}
                        </span>

                        <span className="profile-header-username">
                            @{user?.username}
                        </span>

                        <ChevronDown
                            size={17}
                            className={isOpen ? "profile-chevron-open" : ""}
                        />
                    </>
                ) : (
                    <>
                        <LogIn size={18} />
                        <span>Login</span>
                    </>
                )}
            </button>

            {isOpen && user && (
                <div className="profile-dropdown">
                    <div className="profile-dropdown-header">
                        <div className="profile-dropdown-avatar">
                            {profileImage ? (
                                <img src={profileImage} alt="Profile" />
                            ) : (
                                usernameInitial
                            )}
                        </div>

                        <div className="profile-dropdown-info">
                            <strong>{user?.username || "User"}</strong>
                            <span>Community member</span>
                        </div>
                    </div>

                    <div className="profile-divider" />
                    <div className="profile-detail">
                        <UserRound size={17} />
                        <div>
                            <small>Username</small>
                            <span>@{user?.username || "User"}</span>
                        </div>
                    </div>

                    <div className="profile-detail">
                        <Mail size={17} />
                        <div>
                            <small>Email address</small>
                            <span>{user?.email || "Not available"}</span>
                        </div>
                    </div>

                    <div className="profile-divider" />
                    <button
                        type="button"
                        className="profile-logout"
                        onClick={handleLogout}
                    >
                        <LogOut size={17} />
                        Logout
                    </button>
                </div>
            )}
        </div>
    );
}

export default ProfileMenu;