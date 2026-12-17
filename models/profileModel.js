// The data lives in memory, so it resets when the server restarts
const profiles = [
  {
    id: 1,
    name: 'Aigerim Sadykova',
    email: 'aigerim@example.com',
    title: 'Frontend Developer',
    bio: 'Builds accessible web interfaces.',
    skills: ['HTML', 'CSS', 'JavaScript'],
  },
  {
    id: 2,
    name: 'Daniyar Omarov',
    email: 'daniyar@example.com',
    title: 'Backend Developer',
    bio: 'Works on APIs and databases.',
    skills: ['Node.js', 'MongoDB'],
  },
];

// Only goes up, so the id of a deleted profile is never used again
let nextId = 3;

function findAll() {
  return profiles;
}

function findById(id) {
  return profiles.find((profile) => profile.id === id);
}

function create(data) {
  const profile = { id: nextId, ...data };
  nextId += 1;
  profiles.push(profile);
  return profile;
}

// Returns the updated profile, or null if there is no such id
function update(id, data) {
  const index = profiles.findIndex((profile) => profile.id === id);
  if (index === -1) return null;

  profiles[index] = { id, ...data };
  return profiles[index];
}

// Returns the deleted profile, or null if there is no such id
function remove(id) {
  const index = profiles.findIndex((profile) => profile.id === id);
  if (index === -1) return null;

  const [removed] = profiles.splice(index, 1);
  return removed;
}

module.exports = { findAll, findById, create, update, remove };
