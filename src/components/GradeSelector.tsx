import React from 'react';
import { playClickSound } from '../utils/audio';
import { GraduationCap } from 'lucide-react';

interface GradeSelectorProps {
  selectedGrade: number | null;
  onSelectGrade: (grade: number | null) => void;
}

export const GradeSelector: React.FC<GradeSelectorProps> = ({ selectedGrade, onSelectGrade }) => {
  const grades = [
    { grade: 1, label: 'Lớp 1', age: '6 tuổi', color: 'from-amber-400 to-orange-500' },
    { grade: 2, label: 'Lớp 2', age: '7 tuổi', color: 'from-sky-400 to-blue-600' },
    { grade: 3, label: 'Lớp 3', age: '8 tuổi', color: 'from-emerald-400 to-teal-600' },
    { grade: 4, label: 'Lớp 4', age: '9 tuổi', color: 'from-violet-400 to-purple-600' },
    { grade: 5, label: 'Lớp 5', age: '10 tuổi', color: 'from-rose-400 to-pink-600' },
  ];

  return (
    <div className="my-6">
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-[#287BD6]" />
          <h2 className="font-heading text-lg sm:text-xl font-bold text-[#183B72]">
            Chọn Khối Lớp Học Tập
          </h2>
        </div>
        {selectedGrade !== null && (
          <button
            onClick={() => {
              playClickSound();
              onSelectGrade(null);
            }}
            className="text-xs font-bold text-[#287BD6] hover:underline cursor-pointer"
          >
            Xem tất cả các lớp
          </button>
        )}
      </div>

      {/* Grade Selector Row: Horizontal scroll on mobile, flex on desktop */}
      <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => {
            playClickSound();
            onSelectGrade(null);
          }}
          className={`shrink-0 px-4 py-3 rounded-2xl font-bold text-sm transition-all cursor-pointer btn-3d flex items-center gap-2 ${
            selectedGrade === null
              ? 'bg-[#183B72] text-white shadow-md shadow-blue-900/20'
              : 'bg-white text-[#213650] border-2 border-[#DDE7F2] hover:border-[#287BD6]'
          }`}
        >
          <span>Tất cả các khối</span>
        </button>

        {grades.map((item) => {
          const isSelected = selectedGrade === item.grade;
          return (
            <button
              key={item.grade}
              onClick={() => {
                playClickSound();
                onSelectGrade(isSelected ? null : item.grade);
              }}
              className={`shrink-0 px-5 py-2.5 rounded-2xl transition-all cursor-pointer btn-3d text-left flex items-center gap-3 ${
                isSelected
                  ? 'bg-gradient-to-r text-white shadow-lg shadow-blue-500/25 border-2 border-white'
                  : 'bg-white text-[#213650] border-2 border-[#DDE7F2] hover:border-[#287BD6]'
              } ${isSelected ? item.color : ''}`}
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center font-heading font-extrabold text-base ${
                  isSelected ? 'bg-white/20 text-white' : 'bg-[#EEF6FF] text-[#287BD6]'
                }`}
              >
                {item.grade}
              </div>
              <div>
                <div className="font-bold text-sm leading-tight">{item.label}</div>
                <div className={`text-[11px] font-semibold ${isSelected ? 'text-white/80' : 'text-[#6F8196]'}`}>
                  {item.age}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
