// scripts/seed.js
// Populates the database with realistic sample data for Air University FYP Expo 2026
// Run with: npm run seed

import "dotenv/config";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "../models/schema.js";
import {
  categoriesTable,
  projectsTable,
  judgesTable,
  sponsorsTable,
} from "../models/index.js";

const sql = neon(process.env.DATABASE_URL);
const db = drizzle(sql, { schema });

// ─── Categories ───────────────────────────────────────────────────────────────

const categories = [
  { name: "Artificial Intelligence", description: "Machine learning, deep learning, NLP, and computer vision projects", icon: "brain" },
  { name: "Web Development", description: "Full-stack web applications, APIs, and cloud-native systems", icon: "globe" },
  { name: "Embedded Systems", description: "Microcontroller-based, FPGA, and hardware-software co-design projects", icon: "cpu" },
  { name: "Cybersecurity", description: "Network security, cryptography, penetration testing, and threat analysis", icon: "shield" },
  { name: "Aerospace Engineering", description: "UAV systems, flight simulation, avionics, and aerospace software", icon: "plane" },
  { name: "IoT & Automation", description: "Smart systems, sensor networks, and industrial automation", icon: "wifi" },
  { name: "Data Science", description: "Big data analytics, data visualization, and business intelligence", icon: "bar-chart" },
  { name: "Mobile Development", description: "Android, iOS, and cross-platform mobile applications", icon: "smartphone" },
];

// ─── Projects ─────────────────────────────────────────────────────────────────

const projects = [
  {
    title: "AeroCam: AI-Powered Drone Surveillance System",
    description:
      "An autonomous UAV system equipped with real-time object detection using YOLOv8. Designed for perimeter security at sensitive installations, it can identify unauthorized vehicles, persons, and anomalous activities with 94% accuracy. The ground station dashboard provides live telemetry and AI-generated alerts.",
    category: "Aerospace Engineering",
    teamName: "SkyGuard",
    members: "Ali Hassan, Muhammad Bilal, Sana Tariq",
    supervisorName: "Dr. Naveed Ahmed",
    department: "Aerospace Engineering",
    boothNumber: "A-01",
    techStack: "Python, YOLOv8, OpenCV, ROS2, React, FastAPI",
    tags: "UAV, Computer Vision, Real-time Detection, Security",
    imageUrl: "https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=800&q=80",
    demoUrl: "https://github.com/au-skyguard",
    isFeatured: true,
    award: "Best Aerospace Project",
  },
  {
    title: "PakMed: AI Diagnostic Assistant for Rural Healthcare",
    description:
      "A machine learning platform that assists rural healthcare workers in preliminary diagnosis of common diseases using symptom analysis and medical imaging. Trained on Pakistan-specific datasets, it supports Urdu-language input and works in low-bandwidth environments.",
    category: "Artificial Intelligence",
    teamName: "HealthBridge",
    members: "Fatima Malik, Usman Raza, Ayesha Khan",
    supervisorName: "Dr. Saima Naz",
    department: "Computer Science",
    boothNumber: "B-03",
    techStack: "Python, TensorFlow, Flask, React Native, PostgreSQL",
    tags: "Healthcare, NLP, Medical Imaging, Urdu, ML",
    imageUrl: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&q=80",
    demoUrl: "https://pakmed-demo.vercel.app",
    isFeatured: true,
    award: "Best AI Project",
  },
  {
    title: "SecureNet: Intrusion Detection Using Federated Learning",
    description:
      "A privacy-preserving network intrusion detection system that trains across distributed nodes without sharing raw data. Uses federated learning to build a global threat model, detecting zero-day attacks with an F1 score of 0.91 on the NSL-KDD benchmark.",
    category: "Cybersecurity",
    teamName: "CipherSquad",
    members: "Hamza Iqbal, Zainab Mirza",
    supervisorName: "Dr. Asif Kamal",
    department: "Computer Science",
    boothNumber: "C-07",
    techStack: "Python, PySyft, Flower, Scikit-learn, Docker",
    tags: "Federated Learning, Network Security, IDS, Privacy",
    imageUrl: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&q=80",
    isFeatured: true,
  },
  {
    title: "SmartGrid Monitor: IoT-Based Power Fault Detection",
    description:
      "A real-time power grid monitoring system using IoT sensors deployed across a simulated grid. The system detects voltage anomalies, predicts equipment failures 6 hours in advance using LSTM, and sends automated alerts to grid operators via a web dashboard.",
    category: "IoT & Automation",
    teamName: "GridPulse",
    members: "Omar Sheikh, Rabia Hussain, Ahmed Nawaz",
    supervisorName: "Engr. Kamran Siddiqui",
    department: "Electrical Engineering",
    boothNumber: "D-02",
    techStack: "Arduino, ESP32, MQTT, Node.js, InfluxDB, Grafana",
    tags: "IoT, LSTM, Power Systems, Real-time Monitoring",
    imageUrl: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80",
    isFeatured: false,
  },
  {
    title: "FlightSim Pro: Low-Cost Avionics Training Simulator",
    description:
      "A hardware-in-the-loop flight simulator designed for pilot trainees, using an STM32-based FMU connected to X-Plane 12. Custom-built instrument panels replicate cockpit interfaces at a fraction of commercial simulator cost, making it viable for training academies.",
    category: "Embedded Systems",
    teamName: "AviSim",
    members: "Tariq Mehmood, Nadia Qureshi",
    supervisorName: "Wg Cdr (R) Sohail Baig",
    department: "Aerospace Engineering",
    boothNumber: "A-04",
    techStack: "STM32, C, X-Plane 12, Python, CAN Bus",
    tags: "Avionics, HIL Simulation, STM32, Flight Training",
    imageUrl: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=800&q=80",
    demoUrl: "https://avisim.netlify.app",
    isFeatured: false,
  },
  {
    title: "UrduSenti: Sentiment Analysis for Pakistani Social Media",
    description:
      "A transformer-based sentiment analysis model fine-tuned on Roman Urdu and Urdu-script Twitter data. Achieves 89% accuracy on a self-annotated corpus of 50,000 tweets covering political discourse, product reviews, and public health topics.",
    category: "Data Science",
    teamName: "LinguaTech",
    members: "Sara Ahmed, Ali Zafar, Maryam Shah",
    supervisorName: "Dr. Hira Baig",
    department: "Computer Science",
    boothNumber: "B-09",
    techStack: "Python, HuggingFace, PyTorch, FastAPI, React",
    tags: "NLP, Urdu, Transformer, Sentiment Analysis, Twitter",
    imageUrl: "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=800&q=80",
    isFeatured: false,
  },
  {
    title: "CampusConnect: University Management Mobile App",
    description:
      "A cross-platform mobile application centralizing student life at Air University. Features include timetable management, grade tracking, campus announcements, club registrations, and a peer-to-peer marketplace — all integrated with the university's existing ERP.",
    category: "Mobile Development",
    teamName: "AU DevHub",
    members: "Bilal Rao, Hina Malik, Fahad Awan",
    supervisorName: "Mr. Aamir Hayat",
    department: "Software Engineering",
    boothNumber: "B-11",
    techStack: "Flutter, Dart, Firebase, Node.js, PostgreSQL",
    tags: "Flutter, Firebase, University, ERP, Mobile",
    imageUrl: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&q=80",
    demoUrl: "https://campusconnect-au.web.app",
    isFeatured: true,
  },
  {
    title: "AutoInspect: Defect Detection in Aircraft Components",
    description:
      "A computer vision pipeline for automated quality inspection of aerospace components at PAC Kamra. Using a fine-tuned EfficientNet model, it detects surface cracks, corrosion, and dimensional deviations from microscope imagery with 97% precision.",
    category: "Artificial Intelligence",
    teamName: "VisionTech AU",
    members: "Imran Chaudhry, Kiran Fatima",
    supervisorName: "Dr. Zaheer Abbas",
    department: "Aerospace Engineering",
    boothNumber: "A-06",
    techStack: "Python, EfficientNet, OpenCV, Django, Vue.js",
    tags: "Quality Inspection, Computer Vision, Aerospace, PAC",
    imageUrl: "https://images.unsplash.com/photo-1587293852726-70cdb56c2866?w=800&q=80",
    isFeatured: false,
  },
  {
    title: "AgriSense: Crop Disease Detection via Satellite Imagery",
    description:
      "Uses multispectral satellite imagery from Sentinel-2 to detect crop disease outbreaks in Punjab farmlands. A CNN-based classification model achieves 91% accuracy across 12 common crop diseases, with results visualized on an interactive GIS dashboard.",
    category: "Data Science",
    teamName: "AgriVision",
    members: "Waqas Ali, Sadia Pervaiz, Junaid Masood",
    supervisorName: "Dr. Munir Afridi",
    department: "Computer Science",
    boothNumber: "B-14",
    techStack: "Python, TensorFlow, GEE, Leaflet.js, Flask",
    tags: "Satellite Imagery, CNN, Agriculture, GIS, Remote Sensing",
    imageUrl: "https://images.unsplash.com/photo-1560493676-04071c5f467b?w=800&q=80",
    isFeatured: false,
  },
  {
    title: "CyberShield: Automated Penetration Testing Framework",
    description:
      "A modular automated penetration testing framework targeting web applications. It chains reconnaissance, vulnerability scanning, and exploitation modules, generating executive-level reports. Tested against DVWA and OWASP WebGoat environments.",
    category: "Cybersecurity",
    teamName: "RedTeamAU",
    members: "Adnan Malik, Zara Hussain",
    supervisorName: "Dr. Asif Kamal",
    department: "Computer Science",
    boothNumber: "C-03",
    techStack: "Python, Metasploit API, Nmap, SQLMap, React",
    tags: "Penetration Testing, OWASP, Automation, Security",
    imageUrl: "https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=800&q=80",
    isFeatured: false,
  },
  {
    title: "SmartAttend: Facial Recognition Attendance System",
    description:
      "A contactless attendance management system using FaceNet embeddings and a Raspberry Pi camera module. Deployed across 3 lecture halls in AACK, it marks attendance in real-time with 99.2% accuracy and integrates directly with the university ERP.",
    category: "Embedded Systems",
    teamName: "FaceTrack AU",
    members: "Shahzaib Khan, Maria Arif, Talha Qazi",
    supervisorName: "Mr. Aamir Hayat",
    department: "Software Engineering",
    boothNumber: "D-05",
    techStack: "Python, FaceNet, Raspberry Pi, Flask, PostgreSQL",
    tags: "Face Recognition, Attendance, Raspberry Pi, Biometric",
    imageUrl: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&q=80",
    isFeatured: false,
  },
  {
    title: "PakRoute: AI-Optimized Logistics Platform for SMEs",
    description:
      "A last-mile delivery optimization platform for Pakistani SMEs. Uses reinforcement learning (PPO algorithm) to compute optimal delivery routes considering real-time traffic from the Google Maps API, reducing delivery time by an average of 23% in pilot testing.",
    category: "Web Development",
    teamName: "LogiTech PK",
    members: "Hassan Rana, Ayesha Siddiqui, Ahsan Baig",
    supervisorName: "Dr. Hira Baig",
    department: "Software Engineering",
    boothNumber: "E-01",
    techStack: "Python, Stable Baselines3, Node.js, React, PostgreSQL",
    tags: "Logistics, Reinforcement Learning, Route Optimization, SME",
    imageUrl: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80",
    demoUrl: "https://pakroute.vercel.app",
    isFeatured: false,
    award: "Best Web Application",
  },
];

// ─── Judges ───────────────────────────────────────────────────────────────────

const judges = [
  {
    name: "Air Cdre (R) Tariq Mehmood",
    designation: "Dean of Engineering",
    organization: "Air University, Islamabad",
    bio: "Retired Air Commodore with 30+ years of aerospace engineering experience. Leads the engineering faculty with a focus on UAV systems and avionics research.",
    imageUrl: null,
  },
  {
    name: "Dr. Nadia Rashid",
    designation: "Director R&D",
    organization: "Pakistan Aeronautical Complex (PAC), Kamra",
    bio: "Leading researcher in aerospace manufacturing and quality assurance with over 50 peer-reviewed publications. Specializes in composite materials and structural analysis.",
    imageUrl: null,
  },
  {
    name: "Mr. Salman Chaudhry",
    designation: "Vice President Engineering",
    organization: "Systems Limited",
    bio: "Industry veteran with 20+ years in enterprise software development. Passionate about bridging the gap between academic innovation and real-world deployment.",
    imageUrl: null,
  },
  {
    name: "Dr. Aisha Farooq",
    designation: "Associate Professor, CS",
    organization: "NUST School of Electrical Engineering & Computer Science",
    bio: "AI and machine learning researcher with expertise in federated learning and privacy-preserving computing. IEEE senior member.",
    imageUrl: null,
  },
  {
    name: "Wg Cdr Imran Siddique",
    designation: "OC Software Squadron",
    organization: "Pakistan Air Force",
    bio: "Officer Commanding the PAF Software Squadron, overseeing mission-critical avionics software. Expert in safety-critical systems and DO-178C certification.",
    imageUrl: null,
  },
  {
    name: "Ms. Rida Haider",
    designation: "Head of Technology",
    organization: "Arbisoft, Lahore",
    bio: "Full-stack engineer turned technology leader. Advocates for open source in Pakistan and mentors young engineers through the PSF Pakistan chapter.",
    imageUrl: null,
  },
];

// ─── Sponsors ─────────────────────────────────────────────────────────────────

const sponsors = [
  {
    name: "Pakistan Aeronautical Complex (PAC)",
    tier: "Platinum",
    websiteUrl: "https://www.pac.org.pk",
    description: "Pakistan's premier aerospace manufacturing facility and the primary industry partner of Air University Kamra campus.",
  },
  {
    name: "Pakistan Air Force",
    tier: "Platinum",
    websiteUrl: "https://www.paf.gov.pk",
    description: "The Pakistan Air Force has been a cornerstone sponsor of the FYP Expo since its inception, supporting aerospace and technology innovation.",
  },
  {
    name: "Systems Limited",
    tier: "Gold",
    websiteUrl: "https://www.systemsltd.com",
    description: "Pakistan's largest IT services company providing technology consulting and enterprise solutions across 30+ countries.",
  },
  {
    name: "National ICT R&D Fund",
    tier: "Gold",
    websiteUrl: "https://ictrdf.org.pk",
    description: "Government body funding information and communication technology research and development across Pakistani universities.",
  },
  {
    name: "Arbisoft",
    tier: "Silver",
    websiteUrl: "https://arbisoft.com",
    description: "Award-winning software engineering company based in Lahore, known for fostering engineering talent across Pakistan.",
  },
  {
    name: "Netsol Technologies",
    tier: "Silver",
    websiteUrl: "https://netsoltech.com",
    description: "Global technology company specializing in leasing and finance solutions, headquartered in Lahore.",
  },
  {
    name: "TechVista",
    tier: "Bronze",
    websiteUrl: "https://techvista.net",
    description: "Leading provider of Microsoft solutions and IT infrastructure services across Pakistan.",
  },
  {
    name: "GreenCloud PK",
    tier: "Bronze",
    websiteUrl: null,
    description: "Pakistani cloud hosting and DevOps consultancy supporting local startup ecosystems.",
  },
];

// ─── Main Seed Function ───────────────────────────────────────────────────────

async function seed() {
  console.log("🌱  Starting database seed...\n");

  try {
    // Clear existing data (order matters due to dependencies)
    console.log("🗑️   Clearing existing data...");
    await db.delete(projectsTable);
    await db.delete(categoriesTable);
    await db.delete(judgesTable);
    await db.delete(sponsorsTable);

    // Seed categories
    console.log("📂  Seeding categories...");
    const insertedCategories = await db
      .insert(categoriesTable)
      .values(categories)
      .returning();
    console.log(`    ✓ ${insertedCategories.length} categories inserted`);

    // Seed projects
    console.log("📁  Seeding projects...");
    const insertedProjects = await db
      .insert(projectsTable)
      .values(projects)
      .returning();
    console.log(`    ✓ ${insertedProjects.length} projects inserted`);

    // Seed judges
    console.log("👨‍⚖️   Seeding judges...");
    const insertedJudges = await db
      .insert(judgesTable)
      .values(judges)
      .returning();
    console.log(`    ✓ ${insertedJudges.length} judges inserted`);

    // Seed sponsors
    console.log("🤝  Seeding sponsors...");
    const insertedSponsors = await db
      .insert(sponsorsTable)
      .values(sponsors)
      .returning();
    console.log(`    ✓ ${insertedSponsors.length} sponsors inserted`);

    console.log("\n✅  Database seeded successfully!");
    console.log("\nSummary:");
    console.log(`   Categories : ${insertedCategories.length}`);
    console.log(`   Projects   : ${insertedProjects.length}`);
    console.log(`   Judges     : ${insertedJudges.length}`);
    console.log(`   Sponsors   : ${insertedSponsors.length}`);
  } catch (err) {
    console.error("\n❌  Seed failed:", err);
    process.exit(1);
  }

  process.exit(0);
}

seed();