// Seed de démonstration : node prisma/seed.mjs
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding…");

  // Nettoyage (ordre = contraintes FK)
  await prisma.application.deleteMany();
  await prisma.offer.deleteMany();
  await prisma.studentProfile.deleteMany();
  await prisma.companyProfile.deleteMany();
  await prisma.user.deleteMany();

  const pwd = await bcrypt.hash("password123", 10);

  // --- Entreprises ---
  const techCorp = await prisma.user.create({
    data: {
      email: "contact@techcorp.ma",
      passwordHash: pwd,
      role: "COMPANY",
      company: {
        create: {
          companyName: "TechCorp",
          sector: "Informatique",
          city: "Casablanca",
          website: "https://techcorp.example",
          description:
            "Société de développement logiciel spécialisée en applications web et mobiles.",
        },
      },
    },
    include: { company: true },
  });

  const dataPlus = await prisma.user.create({
    data: {
      email: "rh@dataplus.ma",
      passwordHash: pwd,
      role: "COMPANY",
      company: {
        create: {
          companyName: "DataPlus",
          sector: "Data / IA",
          city: "Rabat",
          description: "Cabinet de conseil en data science et intelligence artificielle.",
        },
      },
    },
    include: { company: true },
  });

  // --- Étudiant ---
  const student = await prisma.user.create({
    data: {
      email: "etudiant@test.ma",
      passwordHash: pwd,
      role: "STUDENT",
      student: {
        create: {
          firstName: "Yassine",
          lastName: "El Amrani",
          school: "ENSIAS",
          fieldOfStudy: "Génie Logiciel",
          phone: "0600000000",
          bio: "Étudiant en 4e année passionné par le développement web.",
        },
      },
    },
    include: { student: true },
  });

  // --- Offres ---
  const offers = await prisma.$transaction([
    prisma.offer.create({
      data: {
        companyId: techCorp.company.id,
        title: "Stage Développeur Full-Stack React/Node",
        description:
          "Participez au développement d'une plateforme SaaS. Stack : React, Node.js, PostgreSQL. Encadrement par un lead développeur.",
        location: "Casablanca",
        domain: "Informatique",
        duration: "6 mois",
        type: "HYBRID",
        remuneration: "3000 MAD/mois",
        skills: "React, Node.js, TypeScript, Git",
        status: "OPEN",
      },
    }),
    prisma.offer.create({
      data: {
        companyId: techCorp.company.id,
        title: "Stage Développeur Mobile Flutter",
        description:
          "Développement d'une application mobile cross-platform. Vous travaillerez sur des fonctionnalités end-to-end.",
        location: "Casablanca",
        domain: "Mobile",
        duration: "4 mois",
        type: "ONSITE",
        skills: "Flutter, Dart, REST API",
        status: "OPEN",
      },
    }),
    prisma.offer.create({
      data: {
        companyId: dataPlus.company.id,
        title: "Stage Data Scientist",
        description:
          "Analyse de données, modèles de ML, dashboards. Python, Pandas, scikit-learn.",
        location: "Rabat",
        domain: "Data / IA",
        duration: "5 mois",
        type: "REMOTE",
        remuneration: "3500 MAD/mois",
        skills: "Python, Pandas, scikit-learn, SQL",
        status: "OPEN",
      },
    }),
  ]);

  // --- Une candidature ---
  await prisma.application.create({
    data: {
      offerId: offers[0].id,
      studentId: student.student.id,
      status: "PENDING",
      coverLetter:
        "Bonjour, je suis très intéressé par ce stage qui correspond à mon profil.",
    },
  });

  console.log("✅ Seed terminé.");
  console.log("   Entreprise : contact@techcorp.ma / password123");
  console.log("   Entreprise : rh@dataplus.ma / password123");
  console.log("   Étudiant   : etudiant@test.ma / password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
