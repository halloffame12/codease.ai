import React from 'react';
import { UserCircleIcon } from './icons';

const Profile: React.FC = () => {
  return (
    <div className="bg-slate-900 rounded-lg shadow-lg p-8 flex flex-col items-center text-center">
        <h1 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
            <UserCircleIcon className="w-8 h-8 text-cyan-400" />
            Profile
        </h1>
        <div className="w-24 h-24 rounded-full bg-slate-700 flex items-center justify-center mb-4">
            <UserCircleIcon className="w-16 h-16 text-slate-400" />
        </div>
        <h2 className="text-xl font-semibold text-slate-200">Demo User</h2>
        <p className="text-slate-400">demo.user@codeease.ai</p>

        <div className="mt-8 border-t border-slate-700 w-full max-w-md pt-6">
            <p className="text-slate-500">This is a placeholder page for user profiles. In a full application, you would be able to edit your details and manage your account here.</p>
        </div>
    </div>
  );
};

export default Profile;
