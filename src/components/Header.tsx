import logoIconDark from "@/assets/logo-icon.png";
import logoIconLight from "@/assets/logo-icon-light.png";

const Header = () => {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border animate-fade-in">
      <div className="container mx-auto px-6 py-4 flex items-center justify-between">
        <a href="/" className="flex items-center gap-3 hover:scale-105 transition-transform cursor-pointer">
          <img src={logoIconLight} alt="AVIA Studio" className="h-8 w-8 dark:hidden" />
          <img src={logoIconDark} alt="AVIA Studio" className="h-8 w-8 hidden dark:block" />
          <span className="text-lg font-semibold tracking-tight text-foreground">
            AVIA STUDIO
          </span>
        </a>
        <nav className="flex items-center gap-4 md:gap-8">
          <a
            href="/"
            className="hidden md:inline text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Home
          </a>
          <a
            href="/#about"
            className="hidden md:inline text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            About Us
          </a>
          <a
            href="/products/tutor-ai/"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Products
          </a>
          <a
            href="/blog/"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Blog
          </a>
          <a
            href="/#contact"
            className="hidden md:inline text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Contact
          </a>
        </nav>
      </div>
    </header>
  );
};

export default Header;