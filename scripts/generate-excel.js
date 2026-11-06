const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

const outputDir = path.resolve(__dirname, '..', 'assets', 'docs', 'database');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// 1. Students Database
const studentsData = [
  ['Enrollment No', 'Student Name', 'Batch', 'Specialization', 'Email', 'Contact', 'Status'],
  ['PGDA-2026-001', 'Aarav Sharma', '2025-2027', 'Protohistoric Archaeology', 'aarav.sharma@pduia.ac.in', '+91 98101 23456', 'Active'],
  ['PGDA-2026-002', 'Bhavya Patel', '2025-2027', 'Epigraphy & Numismatics', 'bhavya.patel@pduia.ac.in', '+91 98202 34567', 'Active'],
  ['PGDA-2026-003', 'Chirag Sen', '2025-2027', 'Structural Conservation', 'chirag.sen@pduia.ac.in', '+91 98303 45678', 'Active'],
  ['PGDA-2026-004', 'Deepika Menon', '2025-2027', 'Underwater Archaeology', 'deepika.menon@pduia.ac.in', '+91 98404 56789', 'Active'],
  ['PGDA-2026-005', 'Eshaan Mukherjee', '2025-2027', 'Geoarchaeology & GIS', 'eshaan.m@pduia.ac.in', '+91 98505 67890', 'Active'],
  ['PGDA-2026-006', 'Farhan Ali', '2025-2027', 'Ancient Architecture', 'farhan.ali@pduia.ac.in', '+91 98606 78901', 'Active'],
  ['PGDA-2026-007', 'Gargi Joshi', '2025-2027', 'Museum Studies & Museology', 'gargi.joshi@pduia.ac.in', '+91 98707 89012', 'Active'],
  ['PGDA-2026-008', 'Himanshu Rao', '2025-2027', 'Prehistoric Archaeology', 'himanshu.rao@pduia.ac.in', '+91 98808 90123', 'Active'],
  ['PGDA-2025-011', 'Isha Deshmukh', '2024-2026', 'Chemical Preservation', 'isha.d@pduia.ac.in', '+91 98909 01234', 'Final Semester'],
  ['PGDA-2025-012', 'Jayant Verma', '2024-2026', 'Numismatics', 'jayant.v@pduia.ac.in', '+91 98110 12345', 'Final Semester'],
  ['PGDA-2025-013', 'Kritika Nair', '2024-2026', 'Structural Conservation', 'kritika.nair@pduia.ac.in', '+91 98221 23456', 'Final Semester'],
  ['PGDA-2025-014', 'Lakshay Bhatia', '2024-2026', 'Protohistoric Archaeology', 'lakshay.b@pduia.ac.in', '+91 98332 34567', 'Graduated']
];

// 2. Trainees Database
const traineesData = [
  ['Trainee ID', 'Officer Name', 'Designation', 'ASI Circle', 'Induction Batch', 'Email', 'Completion Status'],
  ['TRN-2026-101', 'Ramesh Chandra Meena', 'Sr. Conservation Assistant', 'Agra Circle', 'Batch 1 (Sept-Oct 2026)', 'rc.meena@asi.nic.in', 'Completed'],
  ['TRN-2026-102', 'Sunita Sundaram', 'Conservation Assistant', 'Chennai Circle', 'Batch 1 (Sept-Oct 2026)', 'sunita.s@asi.nic.in', 'Completed'],
  ['TRN-2026-103', 'Vikramaditya Solanki', 'Sr. Conservation Assistant', 'Jaipur Circle', 'Batch 1 (Sept-Oct 2026)', 'vikram.solanki@asi.nic.in', 'Completed'],
  ['TRN-2026-104', 'Ananya Banerjee', 'Conservation Assistant', 'Kolkata Circle', 'Batch 1 (Sept-Oct 2026)', 'ananya.b@asi.nic.in', 'Completed'],
  ['TRN-2026-105', 'Pradeep Kulkarni', 'Sr. Conservation Assistant', 'Aurangabad Circle', 'Batch 2 (Oct-Nov 2026)', 'pradeep.k@asi.nic.in', 'In Progress'],
  ['TRN-2026-106', 'Mansi Dwivedi', 'Conservation Assistant', 'Bhopal Circle', 'Batch 2 (Oct-Nov 2026)', 'mansi.d@asi.nic.in', 'In Progress'],
  ['TRN-2026-107', 'Tenzing Norbu', 'Sr. Conservation Assistant', 'Dehradun Circle', 'Batch 2 (Oct-Nov 2026)', 'tenzing.n@asi.nic.in', 'In Progress'],
  ['TRN-2026-108', 'Kavitha Ranganathan', 'Conservation Assistant', 'Bengaluru Circle', 'Batch 2 (Oct-Nov 2026)', 'kavitha.r@asi.nic.in', 'In Progress'],
  ['TRN-2026-109', 'Naveen Kumar Jha', 'Sr. Conservation Assistant', 'Patna Circle', 'Batch 2 (Oct-Nov 2026)', 'naveen.jha@asi.nic.in', 'In Progress'],
  ['TRN-2026-110', 'Gurpreet Singh Brar', 'Conservation Assistant', 'Chandigarh Circle', 'Batch 2 (Oct-Nov 2026)', 'gurpreet.b@asi.nic.in', 'In Progress']
];

// 3. Teachers Database
const teachersData = [
  ['Faculty ID', 'Name', 'Designation', 'Department / Wing', 'Specialization', 'Email', 'Phone'],
  ['FAC-001', 'Prof. (Dr.) Sanjay Manjul', 'Director General & Course Director', 'Executive Directorate', 'Excavation Science, Protohistoric Archaeology', 'director.ioa@asi.nic.in', '+91-120-2333100'],
  ['FAC-002', 'Dr. Anupam Srivastava', 'Reader in Archaeology', 'Department of Archaeology', 'Historical Archaeology, Numismatics', 'anupam.srivastava@asi.nic.in', '+91-120-2333105'],
  ['FAC-003', 'Dr. Rajeev Kumar Verma', 'Reader in Conservation Science', 'Conservation Wing', 'Chemical Preservation, Stone Conservation', 'rajeev.verma@asi.nic.in', '+91-120-2333106'],
  ['FAC-004', 'Dr. Priya Sharma', 'Lecturer in Epigraphy', 'Department of Epigraphy', 'Sanskrit Epigraphy, Coin Legends', 'priya.sharma@asi.nic.in', '+91-120-2333108'],
  ['FAC-005', 'Shri Ranjit Singh', 'Senior Conservation Assistant Trainer', 'Training Directorate', 'Structural Conservation, Site Management', 'ranjit.singh@asi.nic.in', '+91-120-2333110'],
  ['FAC-006', 'Dr. Meena Kumari', 'Lecturer in Prehistory', 'Department of Archaeology', 'Stone Age Studies, Palaeolithic Sites', 'meena.kumari@asi.nic.in', '+91-120-2333112'],
  ['FAC-007', 'Shri Arvind Gupta', 'Librarian & Archival Faculty', 'Central Archaeological Library', 'Archival Science, Manuscript Preservation', 'arvind.gupta@asi.nic.in', '+91-120-2333115'],
  ['FAC-008', 'Dr. V. N. Prabhakar', 'Visiting Professor', 'Excavation Branch', 'Harappan Civilization, Site Recording', 'vn.prabhakar@asi.nic.in', '+91-120-2333120'],
  ['FAC-009', 'Dr. K. C. Nauriyal', 'Adjunct Faculty', 'Heritage Studies', 'Himalayan Archaeology, Medieval Monuments', 'kc.nauriyal@asi.nic.in', '+91-120-2333122']
];

// 4. Study Material Database
const studyMaterialData = [
  ['Material Code', 'Title', 'Subject / Module', 'Course', 'Author / Faculty', 'Format', 'Document Link'],
  ['MAT-PGDA-101', 'Principles and Methods of Stratigraphic Excavation', 'Field Archaeology', 'PGDA', 'Dr. Sanjay Manjul', 'PDF / Syllabus', '/assets/docs/admissions/prospectus_2027_english.pdf'],
  ['MAT-PGDA-102', 'Indian Epigraphy & Palaeography: Brahmi to Nagari', 'Epigraphy', 'PGDA', 'Dr. Priya Sharma', 'PDF / Monograph', '/assets/docs/admissions/prospectus_2027_english.pdf'],
  ['MAT-PGDA-103', 'Stone Conservation & Mortar Analysis Laboratory Manual', 'Conservation Science', 'PGDA & ITP', 'Dr. Rajeev Kumar Verma', 'PDF / Lab Manual', '/assets/docs/admissions/prospectus_2027_english.pdf'],
  ['MAT-PGDA-104', 'Numismatic Evidence in Ancient Indian History', 'Numismatics', 'PGDA', 'Dr. Anupam Srivastava', 'PDF / Reference Guide', '/assets/docs/admissions/prospectus_2027_english.pdf'],
  ['MAT-ITP-201', 'Structural Consolidation of Heritage Monuments (Field Manual)', 'Monuments Conservation', 'ITP Trainees', 'Shri Ranjit Singh', 'PDF / Manual', '/assets/docs/admissions/prospectus_2027_english.pdf'],
  ['MAT-ITP-202', 'Public Works Financial Code & Estimate Preparation for ASI', 'ASI Administration', 'ITP Trainees', 'Administration Wing', 'PDF / Compendium', '/assets/docs/admissions/prospectus_2027_english.pdf'],
  ['MAT-GEN-301', 'Central Archaeological Library Subject Index & Catalogue', 'Library Sciences', 'All Courses', 'Shri Arvind Gupta', 'PDF / Index', '/assets/docs/admissions/prospectus_2027_english.pdf'],
  ['MAT-GEN-302', 'Heritage By-laws & Ancient Monuments Archaeological Sites Act 1958', 'Legal Framework', 'All Courses', 'Archaeological Survey of India', 'PDF / Gazette', '/assets/docs/admissions/prospectus_2027_english.pdf']
];

function createXlsx(filename, data, sheetName) {
  const ws = XLSX.utils.aoa_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  const filePath = path.join(outputDir, filename);
  XLSX.writeFile(wb, filePath);
  console.log(`Created: ${filePath}`);
}

createXlsx('students.xlsx', studentsData, 'Students');
createXlsx('trainees.xlsx', traineesData, 'Trainees');
createXlsx('teachers.xlsx', teachersData, 'Faculty');
createXlsx('study-material.xlsx', studyMaterialData, 'StudyMaterial');

console.log('All Excel database files generated successfully.');
