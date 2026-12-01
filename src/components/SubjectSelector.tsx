import React from 'react';
import { Subject, SubjectId } from '../types/game';
import { SUBJECTS } from '../data/gamesData';
import { playClickSound } from '../utils/audio';
import { BookOpen, ArrowUpRight } from 'lucide-react';

interface SubjectSelectorProps {
  selectedSubject: SubjectId | null;
  onSelectSubject: (subjectId: SubjectId | null) => void;
  gameCountBySubject?: Record<string, number>;
}

export const SubjectSelector: React.FC<SubjectSelectorProps> = ({
  selectedSubject,
  onSelectSubject,
  gameCountBySubject = {},
}) => {
  return (
    <div className="my-8">
      <div className="flex items-center justify-between mb-4 px-1">
        <div>
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#287BD6]" />
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#183B72]">
              Khám Phá Theo Bộ Môn
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#6F8196] font-medium mt-0.5">
            Các môn học cốt lõi theo chuẩn Chương trình GDPT 2018 và Tiếng Anh Quốc tế
          </p>
        </div>
        {selectedSubject !== null && (
          <button
            onClick={() => {
              playClickSound();
              onSelectSubject(null);
            }}
            className="text-xs font-bold text-[#287BD6] hover:underline cursor-pointer"
          >
            Bỏ chọn môn
          </button>
        )}
      </div>

      {/* Grid of 6 Subjects matching Spec: Desktop 6 cols or 3 cols, tablet 3 cols, mobile 2 cols */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {SUBJECTS.map((sub: Subject) => {
          const isSelected = selectedSubject === sub.id;
          const count = gameCountBySubject[sub.id] || 0;

          return (
            <button
              key={sub.id}
              onClick={() => {
                playClickSound();
                onSelectSubject(isSelected ? null : sub.id);
              }}
              className={`group relative p-3 sm:p-4 rounded-2xl text-center transition-all cursor-pointer btn-3d flex flex-col items-center justify-between border-2 ${
                isSelected
                  ? 'border-[#287BD6] bg-white shadow-xl shadow-blue-500/15 scale-[1.02]'
                  : 'border-[#DDE7F2] bg-white hover:border-[#287BD6]/60 hover:shadow-md'
              }`}
            >
              {/* Selected Badge */}
              {isSelected && (
                <span className="absolute -top-2.5 right-2 bg-[#287BD6] text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-xs">
                  Đang chọn
                </span>
              )}

              {/* 3D Icon S01-S06 */}
              <div
                className="w-16 h-16 sm:w-20 sm:h-20 mb-2 rounded-2xl flex items-center justify-center p-1 transition-transform group-hover:scale-110"
                style={{ backgroundColor: sub.bgLight }}
              >
                <img
                  src={sub.icon}
                  alt={`Icon môn ${sub.name}`}
                  className="w-full h-full object-contain filter drop-shadow-sm"
                />
              </div>

              {/* Subject Title */}
              <div className="w-full">
                <h3 className="font-heading font-bold text-sm sm:text-base text-[#183B72] group-hover:text-[#287BD6] transition-colors leading-tight">
                  {sub.shortName}
                </h3>
                <div className="flex items-center justify-center gap-1 text-[11px] font-semibold text-[#6F8196] mt-1">
                  <span>{count > 0 ? `${count} trò chơi` : 'Nhiều bài học'}</span>
                  <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-[#287BD6]" />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
