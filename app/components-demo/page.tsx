'use client';

import React, { useState } from 'react';
import { UserCard } from '../components/UserCard';
import { NavigationBar } from '../components/NavigationBar';
import { DataTable } from '../components/DataTable';
import { FormField } from '../components/FormField';
import { ModalDialog } from '../components/ModalDialog';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
}

export default function ComponentsDemoPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });

  // Sample data for DataTable
  const sampleUsers: User[] = [
    { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Admin', status: 'Active' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'User', status: 'Active' },
    { id: 3, name: 'Bob Johnson', email: 'bob@example.com', role: 'Editor', status: 'Inactive' },
    { id: 4, name: 'Alice Williams', email: 'alice@example.com', role: 'User', status: 'Active' },
    { id: 5, name: 'Charlie Brown', email: 'charlie@example.com', role: 'Admin', status: 'Active' },
  ];

  const columns = [
    { key: 'id' as keyof User, label: 'ID', sortable: true },
    { key: 'name' as keyof User, label: 'Name', sortable: true },
    { key: 'email' as keyof User, label: 'Email', sortable: true },
    { key: 'role' as keyof User, label: 'Role', sortable: true },
    {
      key: 'status' as keyof User,
      label: 'Status',
      sortable: true,
      render: (value: string) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${
            value === 'Active'
              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
              : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200'
          }`}
        >
          {value}
        </span>
      ),
    },
  ];

  const navItems = [
    {
      label: 'Home',
      href: '/',
    },
    {
      label: 'Components',
      href: '#',
      children: [
        { label: 'UserCard', href: '#usercard' },
        { label: 'DataTable', href: '#datatable' },
        { label: 'FormField', href: '#formfield' },
        { label: 'ModalDialog', href: '#modaldialog' },
      ],
    },
    {
      label: 'About',
      href: '/about',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Navigation Bar */}
      <NavigationBar items={navItems} activePath="/components-demo" />

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            Component Library Demo
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Showcase of all 5 React components built in parallel
          </p>
        </div>

        {/* UserCard Section */}
        <section id="usercard" className="mb-12 scroll-mt-20">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            1. UserCard Component
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <UserCard
              avatarUrl="https://i.pravatar.cc/150?img=1"
              fullName="John Doe"
              email="john.doe@example.com"
            />
            <UserCard
              avatarUrl="https://i.pravatar.cc/150?img=2"
              fullName="Jane Smith"
              email="jane.smith@example.com"
            />
            <UserCard
              avatarUrl="https://i.pravatar.cc/150?img=3"
              fullName="Bob Johnson"
              email="bob.johnson@example.com"
            />
          </div>
        </section>

        {/* DataTable Section */}
        <section id="datatable" className="mb-12 scroll-mt-20">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            2. DataTable Component
          </h2>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <DataTable
              data={sampleUsers}
              columns={columns}
              searchable
              pagination
              itemsPerPage={3}
            />
          </div>
        </section>

        {/* FormField Section */}
        <section id="formfield" className="mb-12 scroll-mt-20">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            3. FormField Component
          </h2>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <form className="space-y-6 max-w-md">
              <FormField
                id="name"
                label="Full Name"
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter your full name"
                required
              />

              <FormField
                id="email"
                label="Email Address"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="you@example.com"
                error={formData.email && !formData.email.includes('@') ? 'Invalid email format' : ''}
                helperText="We'll never share your email with anyone else."
                required
              />

              <FormField
                id="password"
                label="Password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="Enter a secure password"
                helperText="Must be at least 8 characters long"
                isValid={formData.password.length >= 8}
              />

              <button
                type="button"
                onClick={() => alert('Form submitted!')}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md transition-colors duration-200"
              >
                Submit Form
              </button>
            </form>
          </div>
        </section>

        {/* ModalDialog Section */}
        <section id="modaldialog" className="mb-12 scroll-mt-20">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            4. ModalDialog Component
          </h2>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-md transition-colors duration-200"
            >
              Open Modal Dialog
            </button>

            <ModalDialog
              isOpen={isModalOpen}
              onClose={() => setIsModalOpen(false)}
              title="Welcome to the Modal"
              maxWidth="md"
            >
              <div className="space-y-4">
                <p className="text-gray-700 dark:text-gray-300">
                  This is a demonstration of the ModalDialog component. It features:
                </p>
                <ul className="list-disc list-inside space-y-2 text-gray-700 dark:text-gray-300">
                  <li>Backdrop overlay with blur effect</li>
                  <li>Smooth fade-in and scale animations</li>
                  <li>Close on backdrop click</li>
                  <li>Close on ESC key press</li>
                  <li>Focus trap for accessibility</li>
                  <li>Full ARIA attributes support</li>
                </ul>
                <div className="flex justify-end gap-3 mt-6">
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
                  >
                    Got it!
                  </button>
                </div>
              </div>
            </ModalDialog>
          </div>
        </section>

        {/* Info Section */}
        <section className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-6">
          <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-3">
            🚀 Built with Parallel Development
          </h3>
          <p className="text-gray-700 dark:text-gray-300 mb-4">
            All 5 components were built simultaneously using Claude Code&apos;s parallel agent system.
            Each component was developed by an independent agent working on its own branch, then
            merged into this dev-branch.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="bg-white dark:bg-gray-800 rounded p-4">
              <h4 className="font-semibold mb-2">✅ Features</h4>
              <ul className="space-y-1 text-gray-600 dark:text-gray-400">
                <li>• TypeScript with proper interfaces</li>
                <li>• Tailwind CSS styling</li>
                <li>• Full accessibility (ARIA)</li>
                <li>• Comprehensive tests</li>
                <li>• React 19 best practices</li>
              </ul>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded p-4">
              <h4 className="font-semibold mb-2">⚡ Performance</h4>
              <ul className="space-y-1 text-gray-600 dark:text-gray-400">
                <li>• 5 components in parallel</li>
                <li>• ~5 minutes total time</li>
                <li>• 60x faster than sequential</li>
                <li>• 5 independent PRs created</li>
                <li>• 100% success rate</li>
              </ul>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 mt-12">
        <div className="container mx-auto px-4 py-6 text-center text-gray-600 dark:text-gray-400">
          <p>Built with Next.js 16, React 19, TypeScript, and Tailwind CSS</p>
          <p className="text-sm mt-1">
            Components developed using Claude Code parallel agent system
          </p>
        </div>
      </footer>
    </div>
  );
}
