import { Link, useNavigate } from "react-router-dom";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { LinkIcon, LogOut } from "lucide-react";
import { UrlState } from "@/context";
import useFetch from "@/hooks/use-fetch";
import { logout } from "@/db/apiAuth";
import { BarLoader } from "react-spinners";
const Header = () => {
  const navigate = useNavigate();
  const { user, fetchUser } = UrlState();

  const { loading, fn:fnLogout } = useFetch(logout);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-slate-950/50 backdrop-blur-xl border-b border-white/5">
        <nav className="container py-4 flex justify-between items-center bg-transparent">
          <Link to="/">
            <img src="/logo.png" className="h-12 sm:h-14 hover:scale-105 transition-transform" alt="Trimrr Logo" />
          </Link>

      <div className="flex items-center gap-2 sm:gap-6 cursor-pointer">
        {user && (
          <div className="flex gap-4 sm:gap-8 mr-2">
            <Link to="/" className="relative group text-gray-300 hover:text-white transition-all duration-300 font-medium text-sm sm:text-base">
              Home
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-500 transition-all duration-300 group-hover:w-full"></span>
            </Link>
            <Link to="/dashboard" className="relative group text-gray-300 hover:text-white transition-all duration-300 font-medium text-sm sm:text-base">
              My Links
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-purple-500 transition-all duration-300 group-hover:w-full"></span>
            </Link>
          </div>
        )}
        {!user ? 
      <Button onClick={() => navigate("/auth")} className="cursor-pointer bg-destructive hover:bg-destructive/90 transition-all">
        Login
      </Button>    
       : (
            <DropdownMenu>
            <DropdownMenuTrigger className="rounded-full cursor-pointer w-8 overflow-hidden select-none">

                <Avatar>
  <AvatarImage src={user?.profile_pic} alt="Avatar" className="object-cover" />
  <AvatarFallback>{user?.name?.split(" ").map(n => n[0]).join("").toUpperCase()}</AvatarFallback>
</Avatar>

            </DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuLabel>{user?.name}</DropdownMenuLabel>
                <DropdownMenuSeparator />
               <DropdownMenuItem>
                  <Link to="/dashboard" className="flex">
                    <LinkIcon className="mr-2 h-4 w-4" />
                    My Links
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-red-400"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span onClick={() => {
                    fnLogout().then(() => {
                      fetchUser();
                      navigate("/");
                    })
                  }}>
                    Logout
                  </span> 
                </DropdownMenuItem>
            </DropdownMenuContent>
            </DropdownMenu>
       ) 
     }
      </div>
    </nav>
  </header>
  {loading && <BarLoader width={"100%"} color="#fff" />}
</>
  );
};

export default Header;




