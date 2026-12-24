const toList = (v) => (v || 'All').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
const isAll = (list) => list.length === 0 || list.includes('all');

function checkEligibility(s, p) {
  const passed = [];
  const failed = [];

  // Minimum marks
  if (Number(s.min_percentage) > 0) {
    if (Number(p.percentage) >= Number(s.min_percentage))
      passed.push(`Your marks (${p.percentage}%) meet the minimum of ${s.min_percentage}%`);
    else failed.push(`Minimum ${s.min_percentage}% marks required (you have ${p.percentage}%)`);
  }

  // Family income
  if (s.max_income !== null && s.max_income !== undefined) {
    if (Number(p.family_income) <= Number(s.max_income))
      passed.push(`Family income is within the limit of Rs. ${s.max_income}`);
    else failed.push(`Family income must be at most Rs. ${s.max_income}`);
  }

  // Category
  const cats = toList(s.categories);
  if (!isAll(cats)) {
    if (cats.includes(String(p.category).toLowerCase())) passed.push(`Category ${p.category} is eligible`);
    else failed.push(`Only for categories: ${s.categories}`);
  }

  // Education level
  const levels = toList(s.education_levels);
  if (!isAll(levels)) {
    if (levels.includes(String(p.education_level).toLowerCase())) passed.push(`Education level ${p.education_level} is eligible`);
    else failed.push(`Only for education levels: ${s.education_levels}`);
  }

  // Course
  const courses = toList(s.courses);
  if (!isAll(courses)) {
    if (courses.includes(String(p.course).toLowerCase())) passed.push(`Course ${p.course} is eligible`);
    else failed.push(`Only for courses: ${s.courses}`);
  }

  // Year of study
  const year = Number(p.year_of_study);
  if (year < Number(s.min_year) || year > Number(s.max_year))
    failed.push(`Only for year ${s.min_year} to ${s.max_year} of study`);
  else if (Number(s.min_year) > 1 || Number(s.max_year) < 10)
    passed.push(`Year ${year} of study is eligible`);

  // Gender
  if (s.gender && s.gender !== 'All') {
    if (s.gender === p.gender) passed.push(`Open to ${s.gender} students`);
    else failed.push(`Only for ${s.gender} students`);
  }

  // State
  if (s.state && s.state.toLowerCase() !== 'all') {
    if (s.state.toLowerCase() === String(p.state).toLowerCase()) passed.push(`Resident of ${s.state}`);
    else failed.push(`Only for residents of ${s.state}`);
  }

  // Disability
  if (Number(s.disability_only) === 1) {
    if (Number(p.disability) === 1) passed.push('Disability criterion satisfied');
    else failed.push('Only for students with disabilities');
  }

  return { eligible: failed.length === 0, passed, failed };
}

module.exports = { checkEligibility };