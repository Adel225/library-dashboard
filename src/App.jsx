import React, { useState, useEffect } from 'react';
import Papa from 'papaparse';
import logo from "./assets/logo.png";
import { Mail, Phone } from "lucide-react";
import { Search, BookOpen, User, Hash, Tag, Layers, Rows } from 'lucide-react';

// Your Google Sheet CSV Link
const CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSGiVbZPgpC9cMgjZzJ7yQXNrh87feYtmr5CoSvqpQGpdNZ_tI6xdmkv44eWYV43cxBmsc6C-qlg8mj/pub?output=csv';

function App() {
  const [headers, setHeaders] = useState([]);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Store the "Column Index" for each filter automatically
  const [indices, setIndices] = useState({
    author: -1,
    title: -1,
    code: -1,
    subject: -1,
    supported: -1
  });

  const [filters, setFilters] = useState({
    author: '',
    title: '',
    courseCode: '',
    subject: '',
    supported: ''
  });

  useEffect(() => {
    Papa.parse(CSV_URL, {
      download: true,
      header: false, // Get raw data to see everything
      skipEmptyLines: true,
      complete: (results) => {
        const rows = results.data;
        if (rows.length > 0) {
          const headerRow = rows[0]; // The first row contains titles like "اسم المؤلف"
          setHeaders(headerRow);
          setData(rows.slice(1));    // The rest is data

          // SMART MAPPING: Find which column number corresponds to each Arabic title
          // We search for unique keywords in the header row
          setIndices({
            author: headerRow.findIndex(h => h && h.includes('المؤلف')),
            title: headerRow.findIndex(h => h && h.includes('عنوان')),
            code: headerRow.findIndex(h => h && (h.includes('كود') || h.includes('ARCH'))),
            // Note: In your sheet, 'رؤوس الموضوعات' might be the Subject or Code, we map loosely
            subject: headerRow.findIndex(h => h && h.includes('الموضوعات')),
            supported: headerRow.findIndex(h => h && h.includes('يدعمه'))
          });
        }
        setLoading(false);
      },
      error: (err) => {
        console.error("Error:", err);
        setLoading(false);
      }
    });
  }, []);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  // Filter Logic: Uses the automatically found indices
  const filteredData = data.filter(row => {
    if (!row) return false;

    // Helper to get text from the specific column index (if found)
    const getTxt = (idx) => (idx !== -1 && row[idx] ? row[idx].toLowerCase() : '');

    return (
      getTxt(indices.author).includes(filters.author.toLowerCase()) &&
      getTxt(indices.title).includes(filters.title.toLowerCase()) &&
      getTxt(indices.code).includes(filters.courseCode.toLowerCase()) &&
      getTxt(indices.subject).includes(filters.subject.toLowerCase()) &&
      getTxt(indices.supported).includes(filters.supported.toLowerCase())
    );
  });

  return (
    <div className="min-h-screen relative font-sans text-gray-800 bg-gray-50">
      
      {/* BACKGROUND */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center fixed pointer-events-none"
        style={{ 
          backgroundImage: 'url("https://images.unsplash.com/photo-1481627834876-b7833e8f5570?q=80&w=2256&auto=format&fit=crop")',
          opacity: 0.08
        }}
      ></div>

      {/* CONTENT */}
      <div className="relative z-10 flex flex-col min-h-screen">
        
        {/* NAVBAR */}
        <nav className="w-full bg-white/90 backdrop-blur-md border-b border-gray-200 sticky top-0 shadow-sm z-50">
          <div className="max-w-[98%] mx-auto px-4">
            <div className="flex justify-between items-center h-16">
              <div className="flex-shrink-0 flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-700 rounded-lg flex items-center justify-center text-white shadow-md">
                <img
                  src={logo}
                  alt="Logo"
                  className="h-20 w-auto object-contain"
                />
                </div>
                <span className="font-bold text-xl tracking-tight text-gray-800">Library Search</span>
              </div>
            </div>
          </div>
        </nav>

        {/* MAIN */}
        <main className="flex-grow w-full px-4 py-8"> 
          
          {/* SEARCH BOX */}
          <div className="max-w-7xl mx-auto bg-white rounded-xl shadow-lg p-6 mb-8 border border-gray-200">
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <input name="author" placeholder="Search Author (المؤلف)" value={filters.author} onChange={handleFilterChange} className="p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
              <input name="title" placeholder="Search Title (العنوان)" value={filters.title} onChange={handleFilterChange} className="p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
              <input name="courseCode" placeholder="Search Code (ARCH 205)" value={filters.courseCode} onChange={handleFilterChange} className="p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
              <input name="subject" placeholder="Search Subject (الموضوعات)" value={filters.subject} onChange={handleFilterChange} className="p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
              <input name="supported" placeholder="Search Supported (يدعمه)" value={filters.supported} onChange={handleFilterChange} className="p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
          </div>

          {/* FULL TABLE */}
          <div className="bg-white shadow-xl rounded-lg overflow-hidden border border-gray-300">
            {loading ? (
              <div className="p-12 text-center text-gray-500">Loading library data...</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse whitespace-nowrap">
                  <thead>
                    <tr className="bg-gray-800 text-white">
                      {headers.map((h, i) => (
                        <th
                          key={i}
                          className="p-3 text-xs font-bold uppercase tracking-wider border-r border-gray-700 max-w-[180px] truncate"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredData.length > 0 ? (
                      filteredData.map((row, rIndex) => (
                        <tr key={rIndex} className="even:bg-gray-50 hover:bg-blue-100 transition border-b border-gray-200 text-sm">
                          {/* Render EVERY cell in the row */}
                          {row.map((cell, cIndex) => (
                            <td
                              key={cIndex}
                              className="p-3 border-r border-gray-200 text-gray-700 max-w-[180px] truncate"
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={headers.length} className="p-8 text-center text-gray-500 italic">
                          No matching results found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
            {!loading && (
              <div className="p-3 bg-gray-100 border-t border-gray-300 text-right text-xs text-gray-600">
                Total Rows: {filteredData.length}
              </div>
            )}
          </div>

        </main>

        
        {/* Footer */}
        <footer className="mt-10 border-t border-gray-200 py-6 bg-gray-50">
          <div className="text-center space-y-2 text-sm text-gray-600">

            <div>
              © {new Date().getFullYear()} Made by{" "}
              <span className="font-semibold text-gray-800">Adel Sameh</span> and{" "}
              <span className="font-semibold text-gray-800">Ebrahim Elkerdasy</span>
            </div>

            <div className="space-x-4">
            <div className="text-md text-gray-900 font-semibold"> 
              Available for freelance projects & collaborations.
            </div>
              <a
                href="mailto:adel.samehlabib@email.com"
                className="hover:text-blue-600 transition"
              >
                <Mail className="w-4 h-4 inline-block mr-1" /> adel.samehlabib@email.com
              </a>

              <a
                href="https://wa.me/201006901212"
                className="hover:text-blue-600 transition"
              >
                <Phone className="w-4 h-4 inline-block mr-1" />+20 100690 1212
              </a>
            </div>

          </div>
        </footer>


      </div>
    </div>
  );
}
export default App;