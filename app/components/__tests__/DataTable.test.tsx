/**
 * DataTable Component Tests
 *
 * Comprehensive test suite for the DataTable component covering:
 * - Basic rendering
 * - Sorting functionality
 * - Pagination
 * - Search/filtering
 * - Loading states
 * - Empty states
 * - Accessibility
 * - Keyboard navigation
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { DataTable, Column } from '../DataTable';

// Test data types
interface TestUser {
  id: number;
  name: string;
  email: string;
  age: number;
}

// Mock test data
const mockUsers: TestUser[] = [
  { id: 1, name: 'Alice Johnson', email: 'alice@example.com', age: 28 },
  { id: 2, name: 'Bob Smith', email: 'bob@example.com', age: 35 },
  { id: 3, name: 'Charlie Brown', email: 'charlie@example.com', age: 42 },
  { id: 4, name: 'Diana Prince', email: 'diana@example.com', age: 31 },
  { id: 5, name: 'Eve Davis', email: 'eve@example.com', age: 27 },
  { id: 6, name: 'Frank Miller', email: 'frank@example.com', age: 39 },
  { id: 7, name: 'Grace Lee', email: 'grace@example.com', age: 33 },
  { id: 8, name: 'Henry Wilson', email: 'henry@example.com', age: 45 },
  { id: 9, name: 'Ivy Chen', email: 'ivy@example.com', age: 29 },
  { id: 10, name: 'Jack Turner', email: 'jack@example.com', age: 37 },
  { id: 11, name: 'Kate Anderson', email: 'kate@example.com', age: 26 },
  { id: 12, name: 'Leo Martinez', email: 'leo@example.com', age: 41 },
];

// Test columns
const testColumns: Column<TestUser>[] = [
  { key: 'id', label: 'ID', sortable: true },
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'age', label: 'Age', sortable: true },
];

describe('DataTable Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Basic Rendering', () => {
    it('should render table with data', () => {
      render(<DataTable<TestUser> data={mockUsers.slice(0, 5)} columns={testColumns} />);

      expect(screen.getByRole('table')).toBeInTheDocument();
      expect(screen.getByText('Alice Johnson')).toBeInTheDocument();
      expect(screen.getByText('bob@example.com')).toBeInTheDocument();
    });

    it('should render all column headers', () => {
      render(<DataTable<TestUser> data={mockUsers} columns={testColumns} />);

      expect(screen.getByText('ID')).toBeInTheDocument();
      expect(screen.getByText('Name')).toBeInTheDocument();
      expect(screen.getByText('Email')).toBeInTheDocument();
      expect(screen.getByText('Age')).toBeInTheDocument();
    });

    it('should render correct number of rows based on page size', () => {
      render(<DataTable<TestUser> data={mockUsers} columns={testColumns} pageSize={5} />);

      const rows = screen.getAllByRole('row');
      // Header row + 5 data rows
      expect(rows).toHaveLength(6);
    });

    it('should use custom render function for cells', () => {
      const customColumns: Column<TestUser>[] = [
        {
          key: 'name',
          label: 'Name',
          render: (value: string, row: TestUser) => (
            <span data-testid={`custom-name-${row.id}`}>
              {value} (ID: {row.id})
            </span>
          ),
        },
      ];

      render(<DataTable<TestUser> data={mockUsers.slice(0, 3)} columns={customColumns} />);

      expect(screen.getByTestId('custom-name-1')).toHaveTextContent('Alice Johnson (ID: 1)');
    });

    it('should apply custom className to container', () => {
      const { container } = render(
        <DataTable<TestUser> data={mockUsers.slice(0, 3)} columns={testColumns} className="custom-class" />
      );

      expect(container.firstChild).toHaveClass('custom-class');
    });
  });

  describe('Sorting Functionality', () => {
    it('should sort column in ascending order when clicking header', async () => {
      const user = userEvent.setup();
      render(<DataTable<TestUser> data={mockUsers.slice(0, 5)} columns={testColumns} />);

      const nameHeader = screen.getByText('Name').closest('th');
      await user.click(nameHeader!);

      const rows = screen.getAllByRole('row').slice(1); // Skip header
      expect(rows[0]).toHaveTextContent('Alice Johnson');
    });

    it('should sort column in descending order on second click', async () => {
      const user = userEvent.setup();
      render(<DataTable<TestUser> data={mockUsers.slice(0, 5)} columns={testColumns} />);

      const nameHeader = screen.getByText('Name').closest('th');
      await user.click(nameHeader!);
      await user.click(nameHeader!);

      const rows = screen.getAllByRole('row').slice(1);
      expect(rows[0]).toHaveTextContent('Eve Davis');
    });

    it('should reset sort on third click', async () => {
      const user = userEvent.setup();
      render(<DataTable<TestUser> data={mockUsers.slice(0, 5)} columns={testColumns} />);

      const nameHeader = screen.getByText('Name').closest('th');
      await user.click(nameHeader!); // asc
      await user.click(nameHeader!); // desc
      await user.click(nameHeader!); // reset

      // Should return to original order
      const rows = screen.getAllByRole('row').slice(1);
      expect(rows[0]).toHaveTextContent('Alice Johnson');
    });

    it('should call onSortChange callback when sorting', async () => {
      const user = userEvent.setup();
      const onSortChange = vi.fn();

      render(
        <DataTable<TestUser> data={mockUsers.slice(0, 5)} columns={testColumns} onSortChange={onSortChange} />
      );

      const ageHeader = screen.getByText('Age').closest('th');
      await user.click(ageHeader!);

      expect(onSortChange).toHaveBeenCalledWith('age', 'asc');
    });

    it('should display sort indicator', async () => {
      const user = userEvent.setup();
      render(<DataTable<TestUser> data={mockUsers.slice(0, 5)} columns={testColumns} />);

      const nameHeader = screen.getByText('Name').closest('th');
      await user.click(nameHeader!);

      expect(nameHeader).toHaveTextContent('↑');
    });

    it('should not sort when column is not sortable', async () => {
      const nonSortableColumns: Column<TestUser>[] = [
        { key: 'id', label: 'ID' },
        { key: 'name', label: 'Name', sortable: true },
      ];

      const user = userEvent.setup();
      render(<DataTable<TestUser> data={mockUsers.slice(0, 3)} columns={nonSortableColumns} />);

      const idHeader = screen.getByText('ID').closest('th');
      await user.click(idHeader!);

      // Order should remain unchanged
      const rows = screen.getAllByRole('row').slice(1);
      expect(rows[0]).toHaveTextContent('1');
    });
  });

  describe('Pagination', () => {
    it('should show pagination controls when data exceeds page size', () => {
      render(<DataTable<TestUser> data={mockUsers} columns={testColumns} pageSize={5} />);

      expect(screen.getByRole('navigation', { name: /pagination navigation/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /go to previous page/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /go to next page/i })).toBeInTheDocument();
    });

    it('should disable previous button on first page', () => {
      render(<DataTable<TestUser> data={mockUsers} columns={testColumns} pageSize={5} />);

      const prevButton = screen.getByRole('button', { name: /go to previous page/i });
      expect(prevButton).toBeDisabled();
    });

    it('should navigate to next page when clicking next', async () => {
      const user = userEvent.setup();
      render(<DataTable<TestUser> data={mockUsers} columns={testColumns} pageSize={5} />);

      const nextButton = screen.getByRole('button', { name: /go to next page/i });
      await user.click(nextButton);

      expect(screen.getByText('Frank Miller')).toBeInTheDocument();
    });

    it('should disable next button on last page', async () => {
      const user = userEvent.setup();
      render(<DataTable<TestUser> data={mockUsers} columns={testColumns} pageSize={5} />);

      const nextButton = screen.getByRole('button', { name: /go to next page/i });
      await user.click(nextButton); // Page 2
      await user.click(nextButton); // Page 3 (last page with 2 items)

      expect(nextButton).toBeDisabled();
    });

    it('should navigate to specific page when clicking page number', async () => {
      const user = userEvent.setup();
      render(<DataTable<TestUser> data={mockUsers} columns={testColumns} pageSize={5} />);

      const page2Button = screen.getByRole('button', { name: /go to page 2/i });
      await user.click(page2Button);

      expect(screen.getByText('Frank Miller')).toBeInTheDocument();
    });

    it('should call onPageChange callback when page changes', async () => {
      const user = userEvent.setup();
      const onPageChange = vi.fn();

      render(
        <DataTable<TestUser> data={mockUsers} columns={testColumns} pageSize={5} onPageChange={onPageChange} />
      );

      const nextButton = screen.getByRole('button', { name: /go to next page/i });
      await user.click(nextButton);

      expect(onPageChange).toHaveBeenCalledWith(2, 5);
    });

    it('should display correct results info', () => {
      render(<DataTable<TestUser> data={mockUsers} columns={testColumns} pageSize={5} />);

      expect(
        screen.getByText('Showing 1 to 5 of 12 results')
      ).toBeInTheDocument();
    });

    it('should update results info when searching', async () => {
      const user = userEvent.setup();
      render(<DataTable<TestUser> data={mockUsers} columns={testColumns} pageSize={5} />);

      const searchInput = screen.getByLabelText(/search/i);
      await user.type(searchInput, 'Alice');

      expect(
        screen.getByText(/showing 1 to 1 of 1 results.*filtered from 12 total entries/i)
      ).toBeInTheDocument();
    });

    it('should not show pagination when single page', () => {
      render(<DataTable<TestUser> data={mockUsers.slice(0, 5)} columns={testColumns} pageSize={10} />);

      expect(
        screen.queryByRole('navigation', { name: /pagination navigation/i })
      ).not.toBeInTheDocument();
    });
  });

  describe('Search and Filter', () => {
    it('should filter data based on search query', async () => {
      const user = userEvent.setup();
      render(<DataTable<TestUser> data={mockUsers} columns={testColumns} />);

      const searchInput = screen.getByLabelText(/search/i);
      await user.type(searchInput, 'Alice');

      expect(screen.getByText('Alice Johnson')).toBeInTheDocument();
      expect(screen.queryByText('Bob Smith')).not.toBeInTheDocument();
    });

    it('should filter across all columns', async () => {
      const user = userEvent.setup();
      render(<DataTable<TestUser> data={mockUsers} columns={testColumns} />);

      const searchInput = screen.getByLabelText(/search/i);
      await user.type(searchInput, 'example.com');

      // All emails contain example.com, so all should be shown (limited by page size)
      expect(screen.getByText('Alice Johnson')).toBeInTheDocument();
    });

    it('should show empty state when no matches found', async () => {
      const user = userEvent.setup();
      render(<DataTable<TestUser> data={mockUsers.slice(0, 3)} columns={testColumns} />);

      const searchInput = screen.getByLabelText(/search/i);
      await user.type(searchInput, 'NonExistentName');

      expect(screen.getByText('No data available')).toBeInTheDocument();
    });

    it('should reset to page 1 when searching', async () => {
      const user = userEvent.setup();
      render(<DataTable<TestUser> data={mockUsers} columns={testColumns} pageSize={5} />);

      // Go to page 2
      const nextButton = screen.getByRole('button', { name: /go to next page/i });
      await user.click(nextButton);

      // Now search
      const searchInput = screen.getByLabelText(/search/i);
      await user.type(searchInput, 'Alice');

      // Should show first page with filtered results
      expect(screen.getByText(/showing 1 to 1 of 1 results/i)).toBeInTheDocument();
      // And Alice should be visible (on page 1)
      expect(screen.getByText('Alice Johnson')).toBeInTheDocument();
    });
  });

  describe('Loading State', () => {
    it('should show loading indicator when isLoading is true', () => {
      render(<DataTable<TestUser> data={[]} columns={testColumns} isLoading={true} />);

      expect(screen.getByText(/loading data/i)).toBeInTheDocument();
      const spinner = screen.getByRole('status').querySelector('.animate-spin');
      expect(spinner).toBeInTheDocument();
    });

    it('should not show table when loading', () => {
      render(<DataTable<TestUser> data={mockUsers} columns={testColumns} isLoading={true} />);

      expect(screen.queryByRole('table')).not.toBeInTheDocument();
    });
  });

  describe('Empty State', () => {
    it('should show empty state when no data', () => {
      render(<DataTable<TestUser> data={[]} columns={testColumns} />);

      expect(screen.getByText('No data available')).toBeInTheDocument();
    });

    it('should show custom empty message', () => {
      render(
        <DataTable<TestUser> data={[]} columns={testColumns} emptyMessage="No users found" />
      );

      expect(screen.getByText('No users found')).toBeInTheDocument();
    });

    it('should show empty state when filter matches nothing', async () => {
      const user = userEvent.setup();
      render(<DataTable<TestUser> data={mockUsers.slice(0, 3)} columns={testColumns} />);

      const searchInput = screen.getByLabelText(/search/i);
      await user.type(searchInput, 'xyznonexistent');

      expect(screen.getByText('No data available')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA labels', () => {
      render(<DataTable<TestUser> data={mockUsers.slice(0, 3)} columns={testColumns} />);

      expect(screen.getByRole('table', { name: /data table/i })).toBeInTheDocument();
      // Search input is a textbox, not a search role
      expect(screen.getByRole('textbox', { name: /search/i })).toBeInTheDocument();
    });

    it('should have aria-sort on sortable headers when sorted', async () => {
      const user = userEvent.setup();
      render(<DataTable<TestUser> data={mockUsers.slice(0, 3)} columns={testColumns} />);

      // Initially no sort
      const nameHeader = screen.getByText('Name').closest('th');
      expect(nameHeader).not.toHaveAttribute('aria-sort');

      // After clicking, it should have aria-sort
      await user.click(nameHeader!);
      expect(nameHeader).toHaveAttribute('aria-sort', 'ascending');
    });

    it('should update aria-sort when sorting changes', async () => {
      const user = userEvent.setup();
      render(<DataTable<TestUser> data={mockUsers.slice(0, 3)} columns={testColumns} />);

      const nameHeader = screen.getByText('Name').closest('th');
      await user.click(nameHeader!);
      await user.click(nameHeader!);

      expect(nameHeader).toHaveAttribute('aria-sort', 'descending');
    });

    it('should have proper aria-current on active page', async () => {
      const user = userEvent.setup();
      render(<DataTable<TestUser> data={mockUsers} columns={testColumns} pageSize={5} />);

      const page1Button = screen.getByRole('button', { name: /go to page 1/i });
      expect(page1Button).toHaveAttribute('aria-current', 'page');
    });

    it('should have screen reader only labels for search', () => {
      render(<DataTable<TestUser> data={mockUsers.slice(0, 3)} columns={testColumns} />);

      // The label element with sr-only class should exist
      const srOnlyLabel = screen.getByText('Search...');
      expect(srOnlyLabel).toHaveClass('sr-only');
    });
  });

  describe('Keyboard Navigation', () => {
    it('should sort when pressing Enter on sortable header', async () => {
      const user = userEvent.setup();
      render(<DataTable<TestUser> data={mockUsers.slice(0, 5)} columns={testColumns} />);

      const nameHeader = screen.getByText('Name').closest('th');
      nameHeader?.focus();
      await user.keyboard('{Enter}');

      expect(nameHeader).toHaveTextContent('↑');
    });

    it('should sort when pressing Space on sortable header', async () => {
      const user = userEvent.setup();
      render(<DataTable<TestUser> data={mockUsers.slice(0, 5)} columns={testColumns} />);

      const nameHeader = screen.getByText('Name').closest('th');
      nameHeader?.focus();
      await user.keyboard(' ');

      expect(nameHeader).toHaveTextContent('↑');
    });

    it('should have tabIndex 0 on sortable columns', () => {
      render(<DataTable<TestUser> data={mockUsers.slice(0, 3)} columns={testColumns} />);

      const nameHeader = screen.getByText('Name').closest('th');
      expect(nameHeader).toHaveAttribute('tabIndex', '0');
    });

    it('should have tabIndex -1 on non-sortable columns', () => {
      const nonSortableColumns: Column<TestUser>[] = [
        { key: 'id', label: 'ID' },
        { key: 'name', label: 'Name', sortable: true },
      ];

      render(<DataTable<TestUser> data={mockUsers.slice(0, 3)} columns={nonSortableColumns} />);

      const idHeader = screen.getByText('ID').closest('th');
      expect(idHeader).toHaveAttribute('tabIndex', '-1');
    });
  });

  describe('Responsive Design', () => {
    it('should have overflow-x-auto for horizontal scroll', () => {
      const { container } = render(
        <DataTable<TestUser> data={mockUsers.slice(0, 3)} columns={testColumns} />
      );

      const tableWrapper = container.querySelector('.overflow-x-auto');
      expect(tableWrapper).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('should handle data with null values', () => {
      const dataWithNulls: TestUser[] = [
        { id: 1, name: 'Alice', email: null as any, age: 28 },
        { id: 2, name: 'Bob', email: 'bob@example.com', age: null as any },
      ];

      render(<DataTable<TestUser> data={dataWithNulls} columns={testColumns} />);

      expect(screen.getByText('Alice')).toBeInTheDocument();
      expect(screen.getByText('Bob')).toBeInTheDocument();
    });

    it('should handle data with undefined values', () => {
      const dataWithUndefined: TestUser[] = [
        { id: 1, name: 'Alice', email: undefined as any, age: 28 },
      ];

      render(<DataTable<TestUser> data={dataWithUndefined} columns={testColumns} />);

      expect(screen.getByText('Alice')).toBeInTheDocument();
    });

    it('should handle single row of data', () => {
      render(<DataTable<TestUser> data={mockUsers.slice(0, 1)} columns={testColumns} />);

      expect(screen.getByText('Alice Johnson')).toBeInTheDocument();
      expect(screen.getByText('Showing 1 to 1 of 1 results')).toBeInTheDocument();
    });

    it('should handle very large page size', () => {
      render(<DataTable<TestUser> data={mockUsers} columns={testColumns} pageSize={1000} />);

      mockUsers.forEach((user) => {
        expect(screen.getByText(user.name)).toBeInTheDocument();
      });

      // No pagination should be shown
      expect(screen.queryByRole('navigation', { name: /pagination/i })).not.toBeInTheDocument();
    });

    it('should handle page size of 1', () => {
      render(<DataTable<TestUser> data={mockUsers.slice(0, 3)} columns={testColumns} pageSize={1} />);

      expect(screen.getByRole('navigation', { name: /pagination/i })).toBeInTheDocument();
    });
  });

  describe('Data Type Handling', () => {
    it('should sort numeric columns correctly', async () => {
      const user = userEvent.setup();
      render(<DataTable<TestUser> data={mockUsers.slice(0, 5)} columns={testColumns} />);

      const ageHeader = screen.getByText('Age').closest('th');
      await user.click(ageHeader!);

      const rows = screen.getAllByRole('row').slice(1);
      expect(within(rows[0]).getByText('27')).toBeInTheDocument(); // Lowest age
    });

    it('should sort string columns correctly', async () => {
      const user = userEvent.setup();
      render(<DataTable<TestUser> data={mockUsers.slice(0, 5)} columns={testColumns} />);

      const nameHeader = screen.getByText('Name').closest('th');
      await user.click(nameHeader!);

      const rows = screen.getAllByRole('row').slice(1);
      expect(within(rows[0]).getByText('Alice Johnson')).toBeInTheDocument(); // Alphabetically first
    });
  });
});
