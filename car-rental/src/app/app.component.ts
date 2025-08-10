import { Component } from '@angular/core';
import { AuthService } from './components/auth/auth.service'; // adjust path if needed
import { FaviconService } from './services/favicon.service';
import { RouterOutlet } from '@angular/router';
import { ToastComponent } from './admin/shared/toast/toast.component';


@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  imports: [RouterOutlet,ToastComponent],
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'car-rental';

  constructor(
    private authService: AuthService,
    private faviconService: FaviconService
  ) {
    // FaviconService will automatically initialize and handle favicon changes
  }
}
