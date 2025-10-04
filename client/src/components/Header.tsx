import { navigationLinks } from "@/data/data";
import { Users } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "./ui/button";
import { useAuthContext } from "@/context/AuthContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Avatar, AvatarFallback } from "./ui/avatar";
import useAuth from "@/hooks/useAuth";
// import { useEffect } from "react";

const Header = () => {
  // States
  const { user } = useAuthContext();
  const { handleLogout } = useAuth();
  const navigate = useNavigate();

  // useEffect(()=>{
  // },[])

  return (
    <nav className="border-b border-gray-800 bg-[#0A0A0A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="bg-purple-600 p-1.5 rounded">
              <Users className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold">MockGPT</span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-8">
            {navigationLinks.map((item, index) => (
              <Link
                to={item.link}
                key={index}
                className="text-gray-300 hover:text-white"
              >
                {item.title}
              </Link>
            ))}
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-4">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Avatar className="h-8 w-8 cursor-pointer bg-gray-900 flex justify-center items-center">
                    <AvatarFallback className="bg-gray-600">
                      {user.name[0].toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="bg-[#2C2C2C] border-[#3D3D3D] text-white hover:bg-[#3D3D3D] p-0"
                >
                  <Button
                    onClick={() => handleLogout()}
                    className="w-full cursor-pointer"
                  >
                    Log out
                  </Button>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <Button
                  variant="ghost"
                  className="hidden md:inline-flex"
                  onClick={() => navigate("/login")}
                >
                  Login
                </Button>
                <Button
                  className="bg-white text-black hover:bg-gray-200"
                  onClick={() => navigate("/signup")}
                >
                  Get started
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Header;
