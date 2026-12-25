import { projects } from "@/lib/projects";
import { SITE_URL } from "@/lib/site";

const PERSON_ID = `${SITE_URL}/#person`;

/** Tells search engines who the site is about, and that the projects are theirs. */
export const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfilePage",
      "@id": `${SITE_URL}/#page`,
      url: `${SITE_URL}/`,
      name: "Fares Mohamed Elsayed | Backend .NET Developer",
      inLanguage: "en",
      mainEntity: { "@id": PERSON_ID },
    },
    {
      "@type": "Person",
      "@id": PERSON_ID,
      name: "Fares Mohamed Elsayed",
      alternateName: ["Fares Mohamed", "فارس محمد"],
      url: `${SITE_URL}/`,
      image: `${SITE_URL}/images/graduation.webp`,
      jobTitle: "Backend .NET Developer",
      worksFor: { "@type": "Organization", name: "Tawjeh", url: "https://tawjeh.net" },
      alumniOf: { "@type": "CollegeOrUniversity", name: "New Cairo Academy" },
      address: { "@type": "PostalAddress", addressLocality: "Cairo", addressCountry: "EG" },
      knowsAbout: ["ASP.NET Core", "C#", "Clean Architecture", "Microservices", "CQRS", "RESTful APIs", "SQL Server", "Redis", "RabbitMQ", "Docker"],
      sameAs: ["https://www.linkedin.com/in/fares-mohamed-dotnet/", "https://github.com/fares-ma"],
    },
    ...projects.map((project) => {
      const repository = project.links.find((link) => link.url.startsWith("https://github.com/"))?.url;
      return {
        "@type": repository ? "SoftwareSourceCode" : "CreativeWork",
        name: project.title,
        description: project.description,
        ...(repository ? { codeRepository: repository } : { url: project.links[0]?.url }),
        creator: { "@id": PERSON_ID },
      };
    }),
  ],
};
