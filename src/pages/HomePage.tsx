import HeroBoardFrameMedia from "@/components/sections/hero/HeroBoardFrameMedia";
import HouseWalkthrough3D from "@/components/sections/walkthrough/HouseWalkthrough3D";
import AboutStatementIconRow from "@/components/sections/about/AboutStatementIconRow";
import FeaturesBentoWidgets from "@/components/sections/features/FeaturesBentoWidgets";
import FeaturesStackingTilesMakro from "@/components/sections/features/FeaturesStackingTilesMakro";
import TestimonialSpotlightCarousel from "@/components/sections/testimonial/TestimonialSpotlightCarousel";
import FaqTrayAccordion from "@/components/sections/faq/FaqTrayAccordion";
import ContactVisitPhotoTray from "@/components/sections/contact/ContactVisitPhotoTray";
import ScrollToneBackdrop from "@/components/kit/ScrollToneBackdrop";
import LoaderChipFillMedia from "@/components/loaders/LoaderChipFillMedia";
import Model1dc23e77 from "@/components/custom/Model1dc23e77";

export default function HomePage() {
  return (
    <>
      <ScrollToneBackdrop

      />

      <LoaderChipFillMedia
        label="Noor niidumees"
      />

      <div id="home" data-webild-section="HeroBoardFrameMedia" data-webild-section-id="HeroBoardFrameMedia-1" data-section="home">
        <HeroBoardFrameMedia
          model={<Model1dc23e77 />}
          modelAriaLabel="3D house model with lawn, driveway, deck, and tree"
          className="bg-transparent"
          tag="Lawn mowing in Saaremaa"
          title="Reliable lawn mowing across Saaremaa"
          description="Noor niidumees keeps residential yards neat with regular mowing, edging, and cleanup across the island."
          primaryButton={{
            text: "Send an inquiry",
            href: "#contact-visit-photo-tray"
          }}
          secondaryButton={{
            text: "Walk inside",
            href: "#house-walkthrough"
          }}
          imageSrc="https://img.b2bpic.net/free-photo/green-grass-field-blue-sky-white-clouds-daytime_395237-60.jpg"
          imageAlt="green grass field under blue sky"
          introDelay={1.2}
          kpis={[
            {
              label: "Lawns mowed",
              value: "150+",
              trend: [
                32,
                54,
                78,
                102,
                128,
                150
              ]
            },
            {
              label: "Satisfaction rate",
              value: "95%"
            },
            {
              label: "Years of experience",
              value: "5+",
              trend: [
                1,
                2,
                3,
                4,
                5
              ]
            }
          ]}
        />
      </div>

      <div id="house-walkthrough" data-webild-section="HouseWalkthrough3D" data-webild-section-id="HouseWalkthrough3D-1" data-section="house-walkthrough">
        <HouseWalkthrough3D />
      </div>

      <div id="about" data-webild-section="AboutStatementIconRow" data-webild-section-id="AboutStatementIconRow-1" data-section="about" data-tone="card">
        <AboutStatementIconRow
          className="bg-transparent"
          title="Local care for Saaremaa yards, week after week. Noor niidumees provides reliable lawn mowing and tidy garden upkeep for homeowners across the island."
          items={[
            {
              icon: "map-pin",
              title: "Local to Saaremaa",
              description: "Dedicated lawn care for residential yards and summer homes across the island."
            },
            {
              icon: "award",
              title: "5+ years of experience",
              description: "150+ lawns mowed with neat trimming, careful edging, and clean paths."
            },
            {
              icon: "thumbs-up",
              title: "95% satisfaction rate",
              description: "Homeowners rely on clear communication and dependable visits throughout the mowing season."
            }
          ]}
        />
      </div>

      <div id="services" data-webild-section="FeaturesBentoWidgets" data-webild-section-id="FeaturesBentoWidgets-1" data-section="services" data-tone="deep" data-gallery>
        <FeaturesBentoWidgets
          className="bg-transparent"
          tag="Services"
          title="Mowing and yard upkeep"
          description="Choose a single cut or regular visits to keep your grass healthy all season."
          backgroundImageSrc="https://img.b2bpic.net/free-photo/still-life-with-gardening-objects_23-2148060739.jpg"
          items={[
            {
              tag: "Full range",
              title: "Lawn and garden tasks",
              description: "Single visits or regular care for lawns, beds, and borders across Saaremaa.",
              tags: [
                "Lawn mowing",
                "Precision edging",
                "Clippings",
                "Fertilization",
                "Aeration",
                "Weed control",
                "Bed tidying"
              ]
            },
            {
              title: "Lawns mowed",
              description: "Regular and one-off cuts completed for local homeowners.",
              value: "150+",
              valueLabel: "across Saaremaa"
            },
            {
              title: "Standard lawn mowing",
              description: "Weekly or bi-weekly mowing at the right height for your grass.",
              imageSrc: "https://img.b2bpic.net/free-photo/close-up-gardener-cutting-pine-branches_23-2148396752.jpg",
              imageAlt: "hands using garden shears on plant"
            },
            {
              title: "Add-on yard upkeep",
              description: "Targeted lawn treatments and cleanup paired with your mowing visit.",
              rows: [
                {
                  label: "Precision edging",
                  value: "Borders"
                },
                {
                  label: "Clippings cleanup",
                  value: "Removal"
                },
                {
                  label: "Fertilization & aeration",
                  value: "Seasonal"
                },
                {
                  label: "Weed management",
                  value: "Targeted"
                }
              ]
            },
            {
              title: "Garden maintenance",
              description: "Light tidying of beds and borders alongside your mowing visit.",
              imageSrc: "https://img.b2bpic.net/free-photo/bouquet-tree-pot_1339-5746.jpg",
              imageAlt: "bouquet tree in pot"
            },
            {
              title: "Satisfaction rate",
              description: "Dependable cuts, clean borders, and tidy finishes every visit.",
              value: "95%",
              valueLabel: "from local homeowners"
            }
          ]}
        />
      </div>

      <div id="product" data-webild-section="FeaturesStackingTilesMakro" data-webild-section-id="FeaturesStackingTilesMakro-1" data-section="product" data-tone="card">
        <FeaturesStackingTilesMakro
          items={[
            {
              tag: "Equipment",
              icon: "wrench",
              title: "Skip buying and maintaining your own gear",
              description: "Instead of buying and maintaining equipment yourself, leave the gear to us. Commercial-grade tools are brought right to your Saaremaa lawn every visit.",
              note: "Commercial-grade tools brought to you",
              imageSrc: "https://img.b2bpic.net/free-photo/still-life-with-gardening-objects_23-2148060740.jpg",
              imageAlt: "Still life with gardening objects"
            },
            {
              tag: "Schedule",
              icon: "calendar-check",
              title: "Free up your weekends all season",
              description: "Stop fitting mowing into busy weekends whenever grass grows tall. Keep your Saaremaa yard on a steady schedule throughout the growing season.",
              note: "Steady schedule through the season",
              imageSrc: "https://img.b2bpic.net/free-photo/man-cutting-grass-with-lawn-mover-back-yard_1303-22794.jpg",
              imageAlt: "Man cutting grass with lawn mover in the back yard"
            },
            {
              tag: "Finish",
              icon: "scissors",
              title: "Clean lines instead of uneven cuts",
              description: "Skip uneven cuts and messy edges around beds and paths. Sharp blades and careful passes give your yard balanced height and crisp borders.",
              note: "Clean lines and an even finish",
              imageSrc: "https://img.b2bpic.net/free-photo/hedge-evergreen-shrubs-green-lawn-no-one-home-garden-landscape-selective-focus_166373-2559.jpg",
              imageAlt: "Hedge of evergreen shrubs next to a green lawn no one Home garden landscape selective focus"
            },
            {
              tag: "Cleanup",
              icon: "leaf",
              title: "No hauling heavy clippings after mowing",
              description: "Forget bagging and hauling away heavy clippings after every cut. Walkways, beds, and lawn are cleared so your yard stays ready to enjoy.",
              note: "Yard left tidy after every visit",
              imageSrc: "https://img.b2bpic.net/free-photo/plants-greenhouse-with-agricultural-tools_1303-14079.jpg",
              imageAlt: "Plants in greenhouse with agricultural tools"
            }
          ]}
        />
      </div>

      <div id="customers" data-webild-section="TestimonialSpotlightCarousel" data-webild-section-id="TestimonialSpotlightCarousel-1" data-section="customers">
        <TestimonialSpotlightCarousel
          tag="Reviews"
          title="What Saaremaa homeowners say"
          items={[
            {
              company: "Saaremaa",
              quote: "One quick phone call and Noor niidumees had our front and back lawns cut evenly, edges trimmed neatly, and clippings cleared before the weekend guests arrived.",
              name: "Natalie Webb",
              role: "Homeowner, Kuressaare",
              imageSrc: "https://img.b2bpic.net/free-photo/woman-gardening-summer-sun_23-2151934171.jpg",
              imageAlt: "Woman gardening in the summer sun",
              stats: [
                {
                  label: "Yard size",
                  value: "1,400 m²"
                },
                {
                  label: "Schedule",
                  value: "Every 2 weeks"
                }
              ]
            },
            {
              company: "Saaremaa",
              quote: "They handled our overgrown orchard grass after a wet spring without leaving clumps or wheel ruts. Now my Saturday mornings stay free for family instead of pushing a mower.",
              name: "Owen Henderson",
              role: "Homeowner, Orissaare",
              imageSrc: "https://img.b2bpic.net/free-photo/happy-attractive-male-gardener-glasses-posing-while-trimming-bush-with-electric-hedge-clippers_7502-10137.jpg",
              imageAlt: "Happy attractive male gardener in glasses posing while trimming bush with electric hedge clippers",
              stats: [
                {
                  label: "Time saved",
                  value: "3 hrs weekly"
                },
                {
                  label: "Care",
                  value: "Mow & trim"
                }
              ]
            },
            {
              company: "Saaremaa",
              quote: "We only reach our cottage every few weeks, yet the lawn always greets us freshly mown and tidy. Reaching Noor niidumees by phone or inquiry form is effortless.",
              name: "Molly Turner",
              role: "Summer cottage owner",
              imageSrc: "https://img.b2bpic.net/free-photo/rear-view-woman-holding-basket-standing-near-ranch_23-2147907099.jpg",
              imageAlt: "Rear view of woman holding basket standing near the ranch",
              stats: [
                {
                  label: "Lawn care",
                  value: "3 seasons"
                },
                {
                  label: "Mowings",
                  value: "Biweekly visits"
                }
              ]
            },
            {
              company: "Saaremaa",
              quote: "Around our flower beds and gravel path, the string trimming is remarkably careful. They always leave the gate closed and blow grass off the stone terrace before leaving.",
              name: "Jacob Sullivan",
              role: "Homeowner, Salme",
              imageSrc: "https://img.b2bpic.net/free-photo/young-handsome-gardener-smiling-holding-big-pot-with-flowers_176420-3813.jpg",
              imageAlt: "Young handsome gardener smiling, holding big pot with flowers",
              stats: [
                {
                  label: "Detailing",
                  value: "Edges & paths"
                },
                {
                  label: "Yard size",
                  value: "950 m²"
                }
              ]
            },
            {
              company: "Saaremaa",
              quote: "After two summers of fighting a stubborn old mower, calling Noor niidumees was the easiest decision. Reliable visits, fair quotes after a quick chat, and a consistently green lawn.",
              name: "Chloe Fletcher",
              role: "Homeowner, Nasva",
              imageSrc: "https://img.b2bpic.net/free-photo/cheerful-woman-with-potted-flower_23-2147768530.jpg",
              imageAlt: "Cheerful woman with potted flower",
              stats: [
                {
                  label: "Response time",
                  value: "Same day"
                },
                {
                  label: "Schedule",
                  value: "Weekly cuts"
                }
              ]
            }
          ]}
        />
      </div>

      <div id="faq-tray-accordion-1" data-webild-section="FaqTrayAccordion" data-webild-section-id="FaqTrayAccordion-1" data-section="faq-tray-accordion-1">
        <FaqTrayAccordion
          tag="Questions"
          title="Before"
          highlight="you call"
          items={[
            {
              title: "What areas do you serve?",
              description: "We mow lawns and maintain yards across Saaremaa, Estonia."
            },
            {
              title: "How often should my lawn be mowed?",
              description: "Every 7 to 14 days works best during the main growing season."
            },
            {
              title: "Do I need to be home during the visit?",
              description: "No, as long as we have clear access to the yard, we can complete the job and leave things tidy."
            },
            {
              title: "How do I get a quote?",
              description: "Send us a message through the contact form or give us a call with your yard size and location."
            },
            {
              title: "What happens if it rains on mowing day?",
              description: "If the grass is too wet to cut cleanly, we will call or message you to move the visit to the next dry day."
            }
          ]}
          help={{
            label: "James Morales",
            title: "Still have questions?",
            description: "Lawn care lead. Call or send an inquiry with your yard size and location.",
            cta: {
              text: "Contact us",
              href: "#contact-visit-photo-tray"
            },
            imageSrc: "https://img.b2bpic.net/free-photo/cheerful-gardener-planting-seedling_329181-20597.jpg",
            imageAlt: "Cheerful gardener planting seedling"
          }}
        />
      </div>

      <div id="contact-visit-photo-tray" data-webild-section="ContactVisitPhotoTray" data-webild-section-id="ContactVisitPhotoTray-1" data-section="contact-visit-photo-tray">
        <ContactVisitPhotoTray
          tag="Contact us"
          title="Call us or request"
          highlight="a quote"
          openTitle="Reach us"
          imageAlt="Natural grass close up"
          nameLabel="Your name"
          emailLabel="Email address"
          dayLabel="Day"
          timeLabel="Time"
          messageLabel="Tell us about your lawn"
          submitText="Send inquiry"
          sentText="Inquiry sent, we'll reply soon"
          sendingText="Sending inquiry..."
          errorText="Could not send, please try again"
          imageSrc="https://img.b2bpic.net/free-photo/natural-grass-close-up_23-2148858205.jpg"
          address=""
          phone=""
          email=""
          hours={[]}
          askTime={false}
        />
      </div>
    </>
  );
}
