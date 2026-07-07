import React from 'react';
import { MapPin, Briefcase, Link as LinkIcon, Calendar, Users, UserCheck, BookOpen, FileCode, ExternalLink } from 'lucide-react';
import { Github } from './icons';
import { motion } from 'framer-motion';

export default function ProfileHeader({ profile }) {
  const joinDate = new Date(profile.created_at).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });

  const cards = [
    {
      label: 'Repositories',
      value: profile.public_repos,
      icon: BookOpen,
      color: 'from-blue-500/10 to-cyan-500/10 border-blue-500/30 text-blue-400',
    },
    {
      label: 'Followers',
      value: profile.followers,
      icon: Users,
      color: 'from-purple-500/10 to-indigo-500/10 border-purple-500/30 text-purple-400',
    },
    {
      label: 'Following',
      value: profile.following,
      icon: UserCheck,
      color: 'from-pink-500/10 to-rose-500/10 border-pink-500/30 text-pink-400',
    },
    {
      label: 'Gists',
      value: profile.public_gists,
      icon: FileCode,
      color: 'from-amber-500/10 to-orange-500/10 border-amber-500/30 text-amber-400',
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="w-full rounded-2xl glass-panel p-6 glow-indigo"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-white/10">
        
        {/* Main Info */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-5">
          <motion.div
            whileHover={{ scale: 1.05 }}
            transition={{ type: "spring", stiffness: 300, damping: 15 }}
            className="relative h-24 w-24 shrink-0 rounded-2xl overflow-hidden border-2 border-indigo-500/50 shadow-lg shadow-indigo-500/10"
          >
            <img 
              src={profile.avatar_url} 
              alt={profile.name || profile.login} 
              className="h-full w-full object-cover"
            />
          </motion.div>

          <div className="space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-baseline gap-2">
              <h2 className="text-2xl font-bold text-white tracking-tight">
                {profile.name || profile.login}
              </h2>
              <a 
                href={profile.html_url} 
                target="_blank" 
                rel="noreferrer"
                className="text-sm font-medium text-indigo-400 hover:text-indigo-300 flex items-center justify-center sm:justify-start gap-1 group transition-colors"
              >
                @{profile.login}
                <ExternalLink className="h-3 w-3 opacity-60 group-hover:opacity-100 transition-opacity" />
              </a>
            </div>

            {profile.bio ? (
              <p className="text-sm text-gray-300 max-w-xl leading-relaxed">
                {profile.bio}
              </p>
            ) : (
              <p className="text-sm italic text-gray-500">
                No biography provided.
              </p>
            )}

            {/* Meta Items Grid */}
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-2 pt-2 text-xs text-gray-400">
              {profile.company && (
                <div className="flex items-center gap-1.5">
                  <Briefcase className="h-3.5 w-3.5 text-indigo-400" />
                  <span>{profile.company}</span>
                </div>
              )}
              {profile.location && (
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-indigo-400" />
                  <span>{profile.location}</span>
                </div>
              )}
              {profile.blog && (
                <div className="flex items-center gap-1.5">
                  <LinkIcon className="h-3.5 w-3.5 text-indigo-400" />
                  <a 
                    href={profile.blog.startsWith('http') ? profile.blog : `https://${profile.blog}`} 
                    target="_blank" 
                    rel="noreferrer"
                    className="hover:text-indigo-300 hover:underline transition-all truncate max-w-[160px]"
                  >
                    {profile.blog}
                  </a>
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-indigo-400" />
                <span>Joined {joinDate}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="shrink-0 flex items-center justify-center lg:self-start">
          <a
            href={profile.html_url}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-sm font-semibold text-white rounded-xl shadow-lg shadow-indigo-500/10 cursor-pointer transition-all hover:-translate-y-0.5"
          >
            <Github className="h-4 w-4" />
            GitHub Profile
          </a>
        </div>
      </div>

      {/* Profile Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
        {cards.map((card, index) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={index}
              variants={itemVariants}
              whileHover={{ scale: 1.02 }}
              className={`flex flex-col p-4 rounded-xl border bg-gradient-to-br ${card.color} glass-panel`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  {card.label}
                </span>
                <Icon className="h-5 w-5 opacity-80" />
              </div>
              <span className="text-2xl font-bold tracking-tight text-white">
                {card.value.toLocaleString()}
              </span>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
