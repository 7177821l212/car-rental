// queries-list.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { QueryService } from './services/query.service';
import { Query } from './models/query.model';

@Component({
  selector: 'app-queries-list',
  templateUrl: './queries-list.component.html',
  styleUrls: ['./queries-list.component.css'],
  imports: [CommonModule]
})
export class QueriesListComponent implements OnInit {
  queries: Query[] = [];
  loading = false;
  error: string | null = null;
  selectedQuery: Query | null = null;
  showDetailsModal = false;

  constructor(private queryService: QueryService) { }

  ngOnInit(): void {
    this.loadQueries();
  }

  loadQueries(): void {
    this.loading = true;
    this.error = null;
    
    console.log('🔄 Loading queries...');
    
    this.queryService.getQueries().subscribe({
      next: (queries: Query[]) => {
        console.log('✅ Queries loaded successfully:', queries);
        console.log('📊 Number of queries:', queries.length);
        console.log('🔍 First query:', queries[0]);
        this.queries = queries;
        this.loading = false;
      },
      error: (error) => {
        console.error('❌ Error loading queries:', error);
        this.error = error.message || 'Failed to load queries';
        this.loading = false;
      }
    });
  }

  openQueryDetails(query: Query): void {
    this.selectedQuery = query;
    this.showDetailsModal = true;
  }

  closeQueryDetails(): void {
    this.selectedQuery = null;
    this.showDetailsModal = false;
  }

  markAsRead(queryId: string): void {
    console.log('📖 Marking query as read:', queryId);
    
    this.queryService.markAsRead(queryId).subscribe({
      next: () => {
        console.log('✅ Query marked as read successfully');
        // Update the query in the list
        const query = this.queries.find(q => q.id === queryId);
        if (query) {
          query.read = true;
        }
      },
      error: (error) => {
        console.error('❌ Error marking query as read:', error);
      }
    });
  }

  updateQueryStatus(queryId: string, status: 'new' | 'replied'): void {
    console.log('🔄 Updating query status:', queryId, 'to', status);
    
    this.queryService.updateQueryStatus(queryId, status).subscribe({
      next: () => {
        console.log('✅ Query status updated successfully');
        // Update the query in the list
        const query = this.queries.find(q => q.id === queryId);
        if (query) {
          query.status = status;
        }
      },
      error: (error) => {
        console.error('❌ Error updating query status:', error);
      }
    });
  }

  deleteQuery(queryId: string): void {
    if (confirm('Are you sure you want to delete this query?')) {
      console.log('🗑️ Deleting query:', queryId);
      
      this.queryService.deleteQuery(queryId).subscribe({
        next: () => {
          console.log('✅ Query deleted successfully');
          // Remove the query from the list
          this.queries = this.queries.filter(q => q.id !== queryId);
        },
        error: (error) => {
          console.error('❌ Error deleting query:', error);
        }
      });
    }
  }

  getStatusClass(status: string): string {
    switch (status.toLowerCase()) {
      case 'new':
        return 'status-new';
      case 'in-progress':
        return 'status-in-progress';
      case 'resolved':
        return 'status-resolved';
      default:
        return 'status-new';
    }
  }

  getReadClass(read: boolean): string {
    return read ? 'read' : 'unread';
  }

  formatDate(date: Date): string {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}