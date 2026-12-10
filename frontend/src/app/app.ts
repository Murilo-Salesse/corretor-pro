import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { UiFeedbackHostComponent } from './shared/components/ui-feedback-host/ui-feedback-host.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, UiFeedbackHostComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
