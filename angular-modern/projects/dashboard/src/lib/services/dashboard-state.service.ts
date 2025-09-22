import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { WidgetModel } from '../models/widget-model';

export interface DashboardLayout {
  title?: string;
  structure?: string;
  modelClass?: any;
  model?: any;
  storage?: any;
  storageId?: string;
  widgets?: WidgetModel[];
}

@Injectable({
  providedIn: 'root'
})
export class DashboardStateService {
  private widgetsSubject = new BehaviorSubject<WidgetModel[]>([]);
  private currentLayoutSubject = new BehaviorSubject<DashboardLayout | null>(null);

  public widgets$ = this.widgetsSubject.asObservable();
  public currentLayout$ = this.currentLayoutSubject.asObservable();

  constructor() {}

  public setWidgets(widgets: WidgetModel[]): void {
    this.widgetsSubject.next([...widgets]);
  }

  public getWidgets(): WidgetModel[] {
    return this.widgetsSubject.value;
  }

  public addWidget(widget: WidgetModel): void {
    const currentWidgets = this.getWidgets();
    this.setWidgets([...currentWidgets, widget]);
  }

  public removeWidget(widget: WidgetModel): void {
    const currentWidgets = this.getWidgets();
    const filteredWidgets = currentWidgets.filter(w => w.storageHash !== widget.storageHash);
    this.setWidgets(filteredWidgets);
  }

  public setCurrentLayout(layout: DashboardLayout): void {
    this.currentLayoutSubject.next(layout);
  }

  public getCurrentLayout(): DashboardLayout | null {
    return this.currentLayoutSubject.value;
  }

  public save(storage?: any): Promise<any> {
    const layout = this.getCurrentLayout();
    const widgets = this.getWidgets();
    
    if (storage && layout?.storageId) {
      const serializedWidgets = widgets.map(w => w.serialize());
      return Promise.resolve(storage.setItem(layout.storageId, serializedWidgets));
    }
    
    return Promise.resolve(null);
  }

  public load(storage?: any): Promise<WidgetModel[]> {
    const layout = this.getCurrentLayout();
    
    if (storage && layout?.storageId) {
      const serializedWidgets = storage.getItem(layout.storageId);
      if (serializedWidgets && Array.isArray(serializedWidgets)) {
        return Promise.resolve([]);
      }
    }
    
    return Promise.resolve([]);
  }

  public clear(): void {
    this.setWidgets([]);
  }
}
