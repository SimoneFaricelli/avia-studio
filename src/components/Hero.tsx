import bannerDark from "@/assets/banner.png";
import bannerLight from "@/assets/banner-light.png";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const Hero = () => {
  const { ref: bannerRef, isVisible: bannerVisible } = useScrollAnimation();
  const { ref: titleRef, isVisible: titleVisible } = useScrollAnimation();
  const { ref: textRef, isVisible: textVisible } = useScrollAnimation();
  const { ref: buttonRef, isVisible: buttonVisible } = useScrollAnimation();

  const scrollToContact = () => {
    const element = document.getElementById("contact");
    element?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="home"
      className="min-h-screen flex flex-col items-center justify-center px-6 pt-20"
    >
      <div className="text-center max-w-4xl mx-auto">
        <div
          ref={bannerRef}
          className={`transition-all duration-700 ${
            bannerVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <img
            src={bannerLight}
            alt="AVIA Studio"
            className="w-full max-w-2xl mx-auto mb-12 dark:hidden"
          />
          <img
            src={bannerDark}
            alt="AVIA Studio"
            className="w-full max-w-2xl mx-auto mb-12 hidden dark:block"
          />
        </div>
        <h1
          ref={titleRef}
          className={`text-4xl md:text-5xl lg:text-6xl font-bold text-foreground tracking-tight mb-6 transition-all duration-700 delay-150 ${
            titleVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          AI Solutions
          <span className="block mt-2">Built for Business.</span>
        </h1>
        <p
          ref={textRef}
          className={`text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed transition-all duration-700 delay-300 ${
            textVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          AVIA Studio develops AI software for businesses. Our product Tutor AI Enterprise
          delivers AI training for employees, with AI skills assessment, personalized
          role-based learning paths and visibility into learning progress.
        </p>
        <div
          ref={buttonRef}
          className={`flex flex-col sm:flex-row items-center justify-center gap-4 transition-all duration-700 delay-500 ${
            buttonVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <a
            href="/products/tutor-ai/"
            className="px-8 py-4 bg-primary text-primary-foreground font-medium rounded-lg hover:opacity-90 transition-all hover:scale-105"
          >
            Discover Tutor AI Enterprise
          </a>
          <button
            onClick={scrollToContact}
            className="px-8 py-4 border border-border text-foreground font-medium rounded-lg hover:bg-secondary transition-all"
          >
            Let's Talk
          </button>
        </div>
      </div>
    </section>
  );
};

export default Hero;
