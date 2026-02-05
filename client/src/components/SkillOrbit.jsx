
import React from 'react';
import OrbitSystem from './OrbitSystem';

const SkillOrbit = ({ skills = [] }) => {
  return (
    <div className="w-full h-full bg-transparent flex items-center justify-center p-4">
      <OrbitSystem skills={skills} />
    </div>
  );
};

export default SkillOrbit;

