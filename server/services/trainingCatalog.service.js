export const TRACK_TOPICS = {
  DSA: [
    "Arrays",
    "Strings",
    "Linked Lists",
    "Stacks",
    "Queues",
    "Trees",
    "Graphs",
    "Dynamic Programming",
  ],
  Aptitude: [
    "Quantitative Basics",
    "Percentages",
    "Profit and Loss",
    "Logical Reasoning",
    "Puzzles",
    "Verbal Ability",
  ],
  Technical: [
    "Java",
    "Python",
    "DBMS",
    "Operating Systems",
    "Computer Networks",
    "OOP",
  ],
  FullStack: [
    "HTML",
    "CSS",
    "JavaScript",
    "React",
    "Node.js",
    "Express.js",
    "MongoDB",
    "Deployment",
  ],
};

export const getTopicsForTrack = (track) => TRACK_TOPICS[track] || [];
