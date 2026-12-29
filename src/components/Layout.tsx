import { Outlet } from "react-router-dom";
import NavbarFloatingPillMedia from "@/components/navbars/NavbarFloatingPillMedia";
import FooterTrayWordmark from "@/components/sections/footer/FooterTrayWordmark";

export default function Layout() {
  return (
    <div className="relative isolate min-h-svh flex flex-col bg-background text-foreground" data-button="chip" data-card="tray" data-pattern="glow">
      <header data-webild-section="Header">
        <NavbarFloatingPillMedia
          brand="Noor niidumees"
          navItems={[
            {
              name: "Walkthrough",
              href: "#house-walkthrough"
            },
            {
              name: "About",
              href: "#about"
            },
            {
              name: "Services",
              href: "#services"
            },
            {
              name: "Why hire us",
              href: "#product"
            },
            {
              name: "Reviews",
              href: "#customers"
            },
            {
              name: "FAQ",
              href: "#faq-tray-accordion-1"
            }
          ]}
          cta={{
            text: "Call or inquire",
            href: "#contact-visit-photo-tray"
          }}
          introDelay={1.2}
          logoSrc="https://storage.googleapis.com/webild/generated/logos/a6dad158-739c-416e-8153-379cb8c507fc-1798547420350.svg"
        />
      </header>
      <main className="flex-grow" data-button="chip" data-card="tray" data-pattern="glow">
        <Outlet />
      </main>
      <footer data-webild-section="Footer" data-section="footer">
        <FooterTrayWordmark
          brand="Noor niidumees"
          wordmark="Noor niidumees."
          columns={[
            {
              title: "Services",
              links: [
                {
                  text: "Lawn mowing",
                  href: "#services"
                },
                {
                  text: "Edging",
                  href: "#services"
                },
                {
                  text: "Cleanup",
                  href: "#services"
                }
              ]
            },
            {
              title: "Explore",
              links: [
                {
                  text: "Walkthrough",
                  href: "#house-walkthrough"
                },
                {
                  text: "About",
                  href: "#about"
                },
                {
                  text: "Hiring vs DIY",
                  href: "#product"
                },
                {
                  text: "Reviews",
                  href: "#customers"
                },
                {
                  text: "FAQ",
                  href: "#faq-tray-accordion-1"
                }
              ]
            },
            {
              title: "Contact",
              links: [
                {
                  text: "Saaremaa, Estonia",
                  href: "#contact-visit-photo-tray"
                },
                {
                  text: "Call us",
                  href: "#contact-visit-photo-tray"
                },
                {
                  text: "Email us",
                  href: "#contact-visit-photo-tray"
                }
              ]
            },
            {
              title: "Legal",
              links: [
                {
                  text: "Privacy policy",
                  href: "#"
                },
                {
                  text: "Terms of service",
                  href: "#"
                }
              ]
            }
          ]}
          copyright="© 2026 Noor niidumees. All rights reserved."
          topText="Back to top"
          logoSrc="https://storage.googleapis.com/webild/generated/logos/a6dad158-739c-416e-8153-379cb8c507fc-1798547420350.svg"
        />
      </footer>
    </div>
  );
}
