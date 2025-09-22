import { Component, Input, Output, EventEmitter, OnInit, OnDestroy, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { MatDialog } from '@angular/material/dialog';
import { Subject, takeUntil } from 'rxjs';
import { WidgetModel, WidgetDefinition } from '../../models/widget-model';
import { WidgetDefCollection } from '../../models/widget-def-collection';
import { DashboardStateService } from '../../services/dashboard-state.service';
import { WidgetSettingsModalComponent } from '../widget-settings-modal/widget-settings-modal.component';

export interface DashboardOptions {
  widgetButtons?: boolean;
  widgetDefinitions?: WidgetDefinition[];
  defaultWidgets?: any[];
  storage?: any;
  storageId?: string;
  storageHash?: string;
  stringifyStorage?: boolean;
  hideToolbar?: boolean;
  toolbarButtonClass?: string;
  hideWidgetSettings?: boolean;
  hideWidgetClose?: boolean;
  settingsModalOptions?: any;
  onSettingsClose?: (result: any, widget: WidgetModel, scope: any) => void;
  onSettingsDismiss?: (reason: any, scope: any) => void;
  sortableOptions?: any;
  explicitSave?: boolean;
}

@Component({
  selector: 'ng-dashboard-dashboard',
  standalone: false,
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit, OnDestroy {
  @Input() options: DashboardOptions = {};
  @Output() widgetChanged = new EventEmitter<any>();
  @Output() widgetAdded = new EventEmitter<WidgetModel>();
  @Output() widgetRemoved = new EventEmitter<WidgetModel>();

  @ViewChild('dashboardContainer', { static: true }) dashboardContainer!: ElementRef;

  public widgets: WidgetModel[] = [];
  public widgetDefs: WidgetDefCollection;
  
  private destroy$ = new Subject<void>();

  constructor(
    private dashboardState: DashboardStateService,
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef
  ) {
    this.widgetDefs = new WidgetDefCollection([]);
  }

  ngOnInit(): void {
    this.initializeOptions();
    this.setupWidgetDefinitions();
    this.subscribeToStateChanges();
    this.loadWidgets();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeOptions(): void {
    const defaultOptions: DashboardOptions = {
      widgetButtons: true,
      widgetDefinitions: [],
      defaultWidgets: [],
      stringifyStorage: true,
      hideToolbar: false,
      toolbarButtonClass: 'btn btn-primary',
      hideWidgetSettings: false,
      hideWidgetClose: false,
      explicitSave: false
    };
    
    this.options = { ...defaultOptions, ...this.options };
  }

  private setupWidgetDefinitions(): void {
    if (this.options.widgetDefinitions && this.options.widgetDefinitions.length > 0) {
      this.widgetDefs = new WidgetDefCollection(this.options.widgetDefinitions);
    } else {
      this.widgetDefs = new WidgetDefCollection([]);
    }
  }

  private subscribeToStateChanges(): void {
    this.dashboardState.widgets$
      .pipe(takeUntil(this.destroy$))
      .subscribe(widgets => {
        this.widgets = widgets;
        this.cdr.detectChanges();
      });
  }

  private loadWidgets(): void {
    if (this.options.defaultWidgets && this.options.defaultWidgets.length > 0) {
      const widgets = this.options.defaultWidgets.map(widgetOptions => {
        const definition = this.widgetDefs.getByName(widgetOptions.name);
        if (definition) {
          return new WidgetModel(definition, widgetOptions);
        }
        return null;
      }).filter(widget => widget !== null) as WidgetModel[];
      
      this.dashboardState.setWidgets(widgets);
    } else if (this.options.storage && this.options.storageId) {
      this.dashboardState.load(this.options.storage).then(widgets => {
        if (widgets.length > 0) {
          this.dashboardState.setWidgets(widgets);
        }
      });
    }
  }

  public addWidget(widgetDef: WidgetDefinition): void {
    const widget = new WidgetModel(widgetDef);
    this.dashboardState.addWidget(widget);
    this.widgetAdded.emit(widget);
    this.emitWidgetChanged();
    this.saveState();
  }

  public removeWidget(widget: WidgetModel): void {
    this.dashboardState.removeWidget(widget);
    this.widgetRemoved.emit(widget);
    this.emitWidgetChanged();
    this.saveState();
  }

  public openWidgetSettings(widget: WidgetModel): void {
    if (this.options.hideWidgetSettings) {
      return;
    }

    const dialogRef = this.dialog.open(WidgetSettingsModalComponent, {
      width: '500px',
      data: {
        widget: widget,
        settingsTemplate: widget.definition.settingsTemplate,
        settingsController: widget.definition.settingsController
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result.result === 'save') {
        if (this.options.onSettingsClose) {
          this.options.onSettingsClose(result, widget, {});
        }
        this.emitWidgetChanged();
        this.saveState();
      } else if (result && result.result === 'cancel') {
        if (this.options.onSettingsDismiss) {
          this.options.onSettingsDismiss('cancel', {});
        }
      }
    });
  }

  public onWidgetDrop(event: CdkDragDrop<WidgetModel[]>): void {
    if (event.previousIndex !== event.currentIndex) {
      moveItemInArray(this.widgets, event.previousIndex, event.currentIndex);
      this.dashboardState.setWidgets([...this.widgets]);
      this.emitWidgetChanged();
      this.saveState();
    }
  }

  public saveDashboard(): void {
    this.saveState();
  }

  public loadDashboard(): void {
    if (this.options.storage && this.options.storageId) {
      this.dashboardState.load(this.options.storage).then(widgets => {
        this.dashboardState.setWidgets(widgets);
      });
    }
  }

  public clear(): void {
    this.dashboardState.clear();
    this.emitWidgetChanged();
    this.saveState();
  }

  private saveState(): void {
    if (!this.options.explicitSave && this.options.storage) {
      this.dashboardState.save(this.options.storage);
    }
  }

  public emitWidgetChanged(): void {
    this.widgetChanged.emit({
      widgets: this.widgets.map(w => w.serialize())
    });
  }

  public getAvailableWidgetDefs(): WidgetDefinition[] {
    if (!this.widgetDefs) {
      return [];
    }
    return Array.from(this.widgetDefs);
  }

  public trackByWidget(index: number, widget: WidgetModel): string {
    return widget.storageHash;
  }
}
