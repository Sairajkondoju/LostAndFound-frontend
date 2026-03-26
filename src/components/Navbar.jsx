import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LogOut, User, Menu, X, LayoutDashboard, Search, PackageMinus, ShieldCheck, QrCode } from "lucide-react";
import { useState } from "react";
import { cn } from "../utils/cn";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navLinks = [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/lost-items", label: "Lost Items", icon: PackageMinus },
    { to: "/found-items", label: "Found Items", icon: Search },
    { to: "/smart-tags", label: "Smart Tags", icon: QrCode },
  ];

  if (user?.role === "ADMIN") {
    navLinks.push({ to: "/admin", label: "Admin", icon: ShieldCheck });
  }

  return (
    <header className="sticky top-0 z-50 animate-fade-in border-b border-sand-200 bg-white/70 backdrop-blur-md transition-all">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="group flex items-center gap-2 font-display text-xl font-bold tracking-tight text-pine transition-colors hover:text-pine/80">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-pine text-white transition-transform group-hover:scale-105">
            <Search size={18} strokeWidth={2.5} />
          </div>
          Campus <span className="text-coral">L&F</span>
        </Link>
        
        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6 font-medium text-sm text-ink/70">
          {navLinks.map((link) => (
            <NavLink 
              key={link.to} 
              to={link.to} 
              className={({ isActive }) => 
                cn(
                  "flex items-center gap-1.5 transition-colors hover:text-ink/100",
                  isActive ? "text-brand-primary font-semibold" : ""
                )
              }
            >
              <link.icon size={16} />
              {link.label}
            </NavLink>
          ))}
          
          <div className="h-6 w-px bg-sand-200 ml-2" />
          
          {user ? (
            <div className="flex items-center gap-4 ml-2">
              <NavLink 
                to="/profile" 
                className={({ isActive }) => 
                  cn(
                    "flex items-center gap-1.5 transition-colors hover:text-ink/100",
                    isActive ? "text-brand-primary font-semibold" : ""
                  )
                }
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-sand-100 ring-2 ring-white">
                  <User size={14} className="text-ink" />
                </div>
                <span className="hidden lg:inline-block">{user.name}</span>
              </NavLink>
              <button 
                onClick={handleLogout} 
                className="flex items-center gap-1.5 rounded-full bg-sand-100 px-4 py-2 text-ink shadow-sm transition-all hover:bg-coral hover:text-white"
              >
                <LogOut size={16} />
                <span className="hidden lg:inline-block">Logout</span>
              </button>
            </div>
          ) : (
            <NavLink to="/login" className="flex items-center rounded-full bg-pine px-5 py-2 text-white shadow-md transition-all hover:bg-pine/90 hover:shadow-lg hover:-translate-y-0.5">
              Login
            </NavLink>
          )}
        </nav>

        {/* Mobile menu button */}
        <button 
          className="md:hidden p-2 text-ink/70 hover:text-ink" 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Nav */}
      {isMobileMenuOpen && (
        <div className="md:hidden animate-slide-up border-t border-sand-200 bg-white px-4 py-4 shadow-xl">
          <nav className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <NavLink 
                key={link.to} 
                to={link.to} 
                onClick={() => setIsMobileMenuOpen(false)}
                className={({ isActive }) => 
                  cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    isActive ? "bg-sand-100 text-brand-primary" : "text-ink/70 hover:bg-sand-50"
                  )
                }
              >
                <link.icon size={18} />
                {link.label}
              </NavLink>
            ))}
            
            <div className="my-2 h-px bg-sand-200" />
            
            {user ? (
              <>
                <NavLink 
                  to="/profile" 
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={({ isActive }) => 
                    cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      isActive ? "bg-sand-100 text-brand-primary" : "text-ink/70 hover:bg-sand-50"
                    )
                  }
                >
                  <User size={18} />
                  My Profile ({user.name})
                </NavLink>
                <button 
                  onClick={() => { handleLogout(); setIsMobileMenuOpen(false); }} 
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-coral hover:bg-sand-50"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </>
            ) : (
              <NavLink 
                to="/login" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex w-full items-center justify-center rounded-full bg-pine px-4 py-2 text-white"
              >
                Login
              </NavLink>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
