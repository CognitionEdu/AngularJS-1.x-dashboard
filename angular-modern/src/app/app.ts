import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { DashboardModule } from '../../projects/dashboard/src/public-api';

@Component({
  selector: 'app-root',
  imports: [DashboardModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('angular-dashboard');

  public dashboardOptions = {
    widgetButtons: true,
    widgetDefinitions: [
      {
        name: 'time',
        title: 'Current Time',
        description: 'Displays the current time',
        template: '<div class="widget-content"><h3>Current Time</h3><p>{{currentTime}}</p></div>',
        controller: 'TimeWidgetController'
      },
      {
        name: 'weather',
        title: 'Weather Widget',
        description: 'Shows weather information',
        template: '<div class="widget-content"><h3>Weather</h3><p>Sunny, 72°F</p></div>'
      },
      {
        name: 'chart',
        title: 'Chart Widget',
        description: 'Displays a sample chart',
        template: '<div class="widget-content"><h3>Sample Chart</h3><div style="height: 100px; background: linear-gradient(45deg, #007bff, #28a745); border-radius: 4px; display: flex; align-items: center; justify-content: center; color: white;">Chart Placeholder</div></div>'
      }
    ],
    defaultWidgets: [
      { name: 'time', title: 'Time Widget' },
      { name: 'weather', title: 'Weather Widget' }
    ],
    storage: localStorage,
    storageId: 'demo-dashboard',
    hideToolbar: false,
    toolbarButtonClass: 'btn btn-primary btn-sm'
  };
}
