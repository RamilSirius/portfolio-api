// Data is stored in an array, so it resets when the server restarts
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

let nextId = 3;

function findAll() {
  return profiles;
}

function findById(id) {
  return profiles.find((p) => p.id === id);
}

function create(data) {
  const profile = { id: nextId++, ...data };
  profiles.push(profile);
  return profile;
}

function update(id, data) {
  const profile = findById(id);
  if (!profile) return null;
  Object.assign(profile, data);
  return profile;
}

function remove(id) {
  const index = profiles.findIndex((p) => p.id === id);
  if (index === -1) return null;
  return profiles.splice(index, 1)[0];
}

module.exports = { findAll, findById, create, update, remove };
