/**
 * Single source of editable ROBOTiX content.
 * Everything flagged `isPlaceholder` must be replaced with official club information.
 * Social URLs and contact details are intentionally `null` until supplied.
 */

export interface NavItem {
  id: string
  label: string
  href: `#${string}`
  index: string
}

export interface SocialLink {
  label: string
  href: string | null
}

export interface Project {
  id: string
  index: string
  title: string
  category: string
  summary: string
  description: string
  technologies: string[]
  image: string
  imageAlt: string
  isPlaceholder: boolean
}

export interface GalleryItem {
  id: string
  title: string
  category: string
  date: string | null
  description: string
  image: string
  alt: string
  /** Panel width / height used inside the corridor. */
  aspect: number
  isPlaceholder: boolean
}

export interface TeamMember {
  id: string
  name: string
  designation: string
  department: string
  bio: string
  image: string
  imageAlt: string
  socials: SocialLink[]
  isPlaceholder: boolean
}

export interface FlagshipEvent {
  id: string
  index: string
  title: string
  category: string
  summary: string
  isPlaceholder: boolean
}

export const SITE = {
  name: 'ROBOTiX',
  club: 'Robotics Club',
  institute: 'National Institute of Technology Raipur',
  region: 'Chhattisgarh, India',
  tagline: ['INNOVATE.', 'CREATE.', 'AUTOMATE.'] as const,
  coordinates: {
    latitude: '21°14′57.84″N',
    longitude: '81°36′17.64″E',
    decimal: '21.249400° N, 81.604900° E',
  },
  logo: {
    light: '/assets/logo/robotix-logo.png',
    dark: '/assets/logo/robotix-logo-black.png',
  },
} as const

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'HOME', href: '#home', index: '00' },
  { id: 'about', label: 'ABOUT', href: '#about', index: '01' },
  { id: 'projects', label: 'PROJECTS', href: '#projects', index: '02' },
  { id: 'gallery', label: 'GALLERY', href: '#gallery', index: '03' },
  { id: 'team', label: 'TEAM', href: '#team', index: '04' },
]

export const SOCIAL_LINKS: SocialLink[] = [
  { label: 'Instagram', href: 'https://www.instagram.com/robotix_nitrr/' },
  { label: 'LinkedIn', href: 'https://in.linkedin.com/company/robotix-club-nit-raipur' },
  { label: 'GitHub', href: null },
  { label: 'YouTube', href: null },
]

export const CONTACT = {
  email: 'rajdor.it@nitrr.ac.in' as string | null,
  phone: null as string | null,
  location: 'NIT Raipur, Chhattisgarh, India',
  website: 'https://robotix.nitrr.ac.in/',
}

export const ABOUT = {
  headline: 'WE TURN CURIOSITY INTO ENGINEERING.',
  founded: '2015',
  facultyInCharge: 'Dr. Rajesh Doriya',
  facultyEmail: 'rajdor.it@nitrr.ac.in',
  description:
    'Founded in 2015, ROBOTiX Club is the robotics club of NIT Raipur — driving hands-on workshops, technical builds, and campus robotics competitions.',
  supporting:
    'From ROS 2, Gazebo simulation, computer vision, and PID control bootcamps to industrial visits like MSME Technology Centre in Durg, members build autonomous systems across mechanical, electronics, and software.',
  disciplines: ['MECHANICAL', 'ELECTRONICS', 'SOFTWARE'],
  pillars: [
    {
      key: 'INNOVATE.',
      text: 'Question how machines could work better. Explore mechanisms, sensors and control ideas before a single part is made.',
    },
    {
      key: 'CREATE.',
      text: 'Turn concepts into hardware — design, fabrication, electronics and firmware built and tested by hand.',
    },
    {
      key: 'AUTOMATE.',
      text: 'Give machines the ability to sense, decide and act on their own through code and autonomous systems.',
    },
  ],
}

export const FLAGSHIP_EVENTS: FlagshipEvent[] = [
  {
    id: 'event-01',
    index: 'E—01',
    title: 'Robothon',
    category: 'Simulation Hackathon',
    summary: 'Simulation hackathons centered on drones, underwater robotics, and autonomous rovers.',
    isPlaceholder: false,
  },
  {
    id: 'event-02',
    index: 'E—02',
    title: 'Vibecoding',
    category: 'Hardware Programming',
    summary: 'Embedded systems and hardware logic programming across Arduino, ESP, and Verilog.',
    isPlaceholder: false,
  },
  {
    id: 'event-03',
    index: 'E—03',
    title: 'Robowar',
    category: '8 kg Combat',
    summary: '8 kg wireless combat robot battles hosted during NIT Raipur’s annual tech fest.',
    isPlaceholder: false,
  },
  {
    id: 'event-04',
    index: 'E—04',
    title: 'Roboquiz',
    category: 'Technical Quiz',
    summary: 'Campus robotics quiz testing engineering fundamentals and applied automation.',
    isPlaceholder: false,
  },
]

const PLACEHOLDER_PROJECT_SUMMARY =
  'Placeholder entry. Replace with the official project name, summary and photographs once confirmed by ROBOTiX.'

export const PROJECTS: Project[] = [
  {
    id: 'project-01',
    index: 'P—01',
    title: 'Project Title 01',
    category: 'Category — to be confirmed',
    summary: PLACEHOLDER_PROJECT_SUMMARY,
    description:
      'This featured slot is reserved for a flagship ROBOTiX build. Add the problem it solves, how it was engineered and what the team learned.',
    technologies: ['Technology TBA', 'Technology TBA'],
    image: '/assets/images/projects/project-01.png',
    imageAlt: 'Placeholder image: a six-legged robot prototype on a dark floor',
    isPlaceholder: true,
  },
  {
    id: 'project-02',
    index: 'P—02',
    title: 'Project Title 02',
    category: 'Category — to be confirmed',
    summary: PLACEHOLDER_PROJECT_SUMMARY,
    description: 'Add the project overview, the team behind it and its current status.',
    technologies: ['Technology TBA'],
    image: '/assets/images/projects/project-02.png',
    imageAlt: 'Placeholder image: a small wheeled rover with a lidar sensor',
    isPlaceholder: true,
  },
  {
    id: 'project-03',
    index: 'P—03',
    title: 'Project Title 03',
    category: 'Category — to be confirmed',
    summary: PLACEHOLDER_PROJECT_SUMMARY,
    description: 'Add the project overview, the team behind it and its current status.',
    technologies: ['Technology TBA'],
    image: '/assets/images/projects/project-03.png',
    imageAlt: 'Placeholder image: close-up of a microcontroller circuit board',
    isPlaceholder: true,
  },
  {
    id: 'project-04',
    index: 'P—04',
    title: 'Project Title 04',
    category: 'Category — to be confirmed',
    summary: PLACEHOLDER_PROJECT_SUMMARY,
    description: 'Add the project overview, the team behind it and its current status.',
    technologies: ['Technology TBA'],
    image: '/assets/images/projects/project-04.png',
    imageAlt: 'Placeholder image: a robotic gripper holding a small cube',
    isPlaceholder: true,
  },
]

const PLACEHOLDER_GALLERY_DESCRIPTION =
  'Placeholder frame. Replace with an official ROBOTiX photograph, caption and date.'

export const GALLERY_ITEMS: GalleryItem[] = [
  { id: 'g01', title: 'Workbench', category: 'Workshop', date: null, description: PLACEHOLDER_GALLERY_DESCRIPTION, image: '/assets/images/gallery/gallery-01.png', alt: 'Placeholder: people working at a robotics workbench', aspect: 1.5, isPlaceholder: true },
  { id: 'g02', title: 'Arena', category: 'Competition', date: null, description: PLACEHOLDER_GALLERY_DESCRIPTION, image: '/assets/images/gallery/gallery-02.png', alt: 'Placeholder: small robots on a competition arena', aspect: 1.25, isPlaceholder: true },
  { id: 'g03', title: 'Joint Detail', category: 'Mechanical', date: null, description: PLACEHOLDER_GALLERY_DESCRIPTION, image: '/assets/images/gallery/gallery-03.png', alt: 'Placeholder: close-up of a servo joint and bracket', aspect: 0.75, isPlaceholder: true },
  { id: 'g04', title: 'Kinematics Board', category: 'Design Session', date: null, description: PLACEHOLDER_GALLERY_DESCRIPTION, image: '/assets/images/gallery/gallery-04.png', alt: 'Placeholder: whiteboard covered in leg kinematics sketches', aspect: 1.6, isPlaceholder: true },
  { id: 'g05', title: 'Hexapod Prototype', category: 'Legged Robotics', date: null, description: PLACEHOLDER_GALLERY_DESCRIPTION, image: '/assets/images/projects/project-01.png', alt: 'Placeholder: six-legged robot prototype', aspect: 1.35, isPlaceholder: true },
  { id: 'g06', title: 'Print Run', category: 'Fabrication', date: null, description: PLACEHOLDER_GALLERY_DESCRIPTION, image: '/assets/images/gallery/gallery-05.png', alt: 'Placeholder: 3D printer printing a robot part', aspect: 1, isPlaceholder: true },
  { id: 'g07', title: 'Rover Test', category: 'Autonomy', date: null, description: PLACEHOLDER_GALLERY_DESCRIPTION, image: '/assets/images/projects/project-02.png', alt: 'Placeholder: wheeled rover on a lab floor', aspect: 1.5, isPlaceholder: true },
  { id: 'g08', title: 'Control Board', category: 'Electronics', date: null, description: PLACEHOLDER_GALLERY_DESCRIPTION, image: '/assets/images/projects/project-03.png', alt: 'Placeholder: microcontroller board with wiring', aspect: 0.8, isPlaceholder: true },
  { id: 'g09', title: 'Airframe', category: 'Aerial Systems', date: null, description: PLACEHOLDER_GALLERY_DESCRIPTION, image: '/assets/images/gallery/gallery-06.png', alt: 'Placeholder: drone frame with exposed electronics', aspect: 1.4, isPlaceholder: true },
  { id: 'g10', title: 'Gripper', category: 'Manipulation', date: null, description: PLACEHOLDER_GALLERY_DESCRIPTION, image: '/assets/images/projects/project-04.png', alt: 'Placeholder: robotic gripper holding a cube', aspect: 1.1, isPlaceholder: true },
]

const PLACEHOLDER_SOCIALS: SocialLink[] = [
  { label: 'LinkedIn', href: null },
  { label: 'GitHub', href: null },
]

export const TEAM_MEMBERS: TeamMember[] = [1, 2, 3, 4].map((n) => ({
  id: `member-0${n}`,
  name: `Member Name 0${n}`,
  designation: 'Designation — TBA',
  department: 'Department — TBA',
  bio: 'Placeholder profile. Replace with the official member name, role, department and photograph.',
  image: `/assets/images/team/member-0${n}.png`,
  imageAlt: `Placeholder portrait ${n}: a silhouetted figure`,
  socials: PLACEHOLDER_SOCIALS,
  isPlaceholder: true,
}))
