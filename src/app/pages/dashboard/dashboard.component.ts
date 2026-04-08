import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AnimatedNumberComponent } from './animated-number.component';

type HouseStatus = 'paid' | 'pending' | 'issue' | 'rented' | 'vacant';

type HouseCard = {
  id: string;
  block: string;
  lot: string;
  occupancyStatus: 'Owner Occupied' | 'Rented' | 'Vacant';
  residentName: string;
  status: HouseStatus;
  occupantType: 'Owner' | 'Renter';
  ownerName: string;
  lessorName: string;
  renterName: string;
  leaseLabel: string;
  positionLabel: string;
  paymentLabel: string;
  concernStatus: 'No active concern' | 'Open concern' | 'For guard action';
  proofs: string[];
  notes: string[];
  remarks: string;
};

type PhaseColumn = {
  title: string;
  houses: HouseCard[];
};

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, AnimatedNumberComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent {
  protected readonly profileName = localStorage.getItem('br9_display_name') || 'Officer Admin';
  protected readonly profileRoleLabel = 'President';
  protected searchTerm = '';
  protected activeStatusFilter: 'all' | HouseStatus = 'all';
  protected activeOccupancyFilter: 'all' | 'Owner' | 'Renter' = 'all';

  protected readonly legend = [
    { key: 'paid', label: 'Paid' },
    { key: 'pending', label: 'Pending check' },
    { key: 'issue', label: 'Needs action' },
    { key: 'rented', label: 'Renter occupied' },
    { key: 'vacant', label: 'Vacant' }
  ] as const;

  protected readonly phaseColumns: PhaseColumn[] = [
    {
      title: 'Phase 1',
      houses: this.buildPhaseHouses('P1', 1, 50)
    },
    {
      title: 'Phase 2',
      houses: this.buildPhaseHouses('P2', 3, 50)
    }
  ];

  protected selectedHouse = this.phaseColumns[0].houses[0];

  constructor(private readonly router: Router) {}

  protected selectHouse(house: HouseCard): void {
    this.selectedHouse = house;
  }

  protected setStatusFilter(filter: 'all' | HouseStatus): void {
    this.activeStatusFilter = filter;
  }

  protected setOccupancyFilter(filter: 'all' | 'Owner' | 'Renter'): void {
    this.activeOccupancyFilter = filter;
  }

  protected onSearch(value: string): void {
    this.searchTerm = value;
  }

  protected openSettings(): void {
    window.alert('Settings panel can be added next.');
  }

  protected updateOccupancy(status: HouseCard['occupancyStatus']): void {
    const updatedHouse = this.buildOccupancyUpdate(this.selectedHouse, status);

    for (const phase of this.phaseColumns) {
      const houseIndex = phase.houses.findIndex((house) => house.id === updatedHouse.id);

      if (houseIndex !== -1) {
        phase.houses[houseIndex] = updatedHouse;
        break;
      }
    }

    this.selectedHouse = updatedHouse;
  }

  protected get filteredPhaseColumns(): PhaseColumn[] {
    return this.phaseColumns
      .map((phase) => ({
        ...phase,
        houses: phase.houses.filter((house) => this.matchesFilters(house))
      }))
      .filter((phase) => phase.houses.length > 0);
  }

  protected get totalHouseholds(): number {
    return this.phaseColumns.reduce((total, phase) => total + phase.houses.length, 0);
  }

  protected get paidCount(): number {
    return this.countByStatus('paid');
  }

  protected get pendingCount(): number {
    return this.countByStatus('pending');
  }

  protected get issueCount(): number {
    return this.countByStatus('issue');
  }

  protected get rentedCount(): number {
    return this.countByStatus('rented');
  }

  protected get vacantCount(): number {
    return this.countByStatus('vacant');
  }

  protected get ownerCount(): number {
    return this.phaseColumns.reduce(
      (total, phase) => total + phase.houses.filter((house) => house.occupancyStatus === 'Owner Occupied').length,
      0
    );
  }

  protected signOut(): void {
    localStorage.removeItem('br9_display_name');
    localStorage.removeItem('br9_role');
    localStorage.removeItem('br9_username');
    void this.router.navigate(['/']);
  }

  private buildPhaseHouses(prefix: string, startBlock: number, count: number): HouseCard[] {
    const residentLastNames = [
      'Santos',
      'Garcia',
      'Torres',
      'Reyes',
      'Navarro',
      'Luna',
      'Bautista',
      'Aquino',
      'Ramos',
      'Lim'
    ];
    const statuses: HouseStatus[] = ['paid', 'pending', 'issue', 'rented', 'vacant'];

    return Array.from({ length: count }, (_, index) => {
      const number = index + 1;
      const blockNumber = startBlock + Math.floor(index / 5);
      const lotNumber = ((index * 3) % 15) + 1;
      const status = statuses[index % statuses.length];
      const isRenter = status === 'rented';
      const ownerName = `${residentLastNames[index % residentLastNames.length]} Family`;
      const renterName = `${residentLastNames[(index + 3) % residentLastNames.length]} Tenant`;
      const residentName = status === 'vacant' ? 'No active occupant' : isRenter ? renterName : ownerName;
      const occupancyStatus = status === 'vacant' ? 'Vacant' : isRenter ? 'Rented' : 'Owner Occupied';

      return {
        id: `${prefix}-${number.toString().padStart(2, '0')}`,
        block: `Blk ${blockNumber}`,
        lot: `Lot ${lotNumber}`,
        occupancyStatus,
        residentName,
        status,
        occupantType: isRenter ? 'Renter' : 'Owner',
        ownerName,
        lessorName: ownerName,
        renterName: status === 'vacant' ? 'No active renter' : isRenter ? renterName : 'No active renter',
        leaseLabel: isRenter ? 'Lease term: Jan 2026 to Dec 2026' : 'No active lease',
        positionLabel:
          status === 'vacant' ? 'Vacant house record' : index % 7 === 0 ? 'Treasurer Access' : 'Resident Account',
        paymentLabel:
          status === 'paid'
            ? 'Paid for March 2026'
            : status === 'pending'
              ? 'Pending verification'
              : status === 'issue'
                ? 'Needs officer action'
                : status === 'rented'
                  ? 'Paid via owner account'
                  : 'House is currently vacant',
        concernStatus:
          status === 'issue'
            ? 'Open concern'
            : status === 'pending'
              ? 'For guard action'
              : 'No active concern',
        proofs:
          status === 'issue'
            ? ['No recent proof uploaded', 'Last valid receipt: February 2026']
            : status === 'pending'
              ? ['Deposit slip uploaded', 'Waiting for treasurer review']
              : status === 'rented'
                ? ['Owner payment receipt', 'Renter acknowledgment note']
                : status === 'vacant'
                  ? ['No current payment proof linked', 'Awaiting next occupancy update']
                  : ['Official receipt approved', 'Ledger updated successfully'],
        notes:
          status === 'issue'
            ? ['Contact resident this week.', 'Check unpaid balance before next billing.']
            : status === 'pending'
              ? ['Validate screenshot amount.', 'Confirm posting date in ledger.']
              : status === 'rented'
                ? ['Rental occupancy confirmed.', 'Coordinate with owner for renewals.']
                : status === 'vacant'
                  ? ['Vacancy logged by officer.', 'Wait for new occupancy update.']
                  : ['No pending follow-up.', 'Resident account is in good standing.'],
        remarks:
          status === 'issue'
            ? 'Check payment history and contact resident.'
            : status === 'pending'
              ? 'Treasurer validation still needed.'
              : status === 'rented'
                ? 'Rental occupancy is currently active.'
                : status === 'vacant'
                  ? 'House is currently vacant.'
                  : 'Account is in good standing.'
      };
    });
  }

  private countByStatus(status: HouseStatus): number {
    return this.phaseColumns.reduce(
      (total, phase) => total + phase.houses.filter((house) => house.status === status).length,
      0
    );
  }

  private buildOccupancyUpdate(house: HouseCard, status: HouseCard['occupancyStatus']): HouseCard {
    if (status === 'Rented') {
      return {
        ...house,
        occupancyStatus: 'Rented',
        occupantType: 'Renter',
        status: 'rented',
        residentName: house.renterName,
        leaseLabel: 'Lease term: Jan 2026 to Dec 2026',
        paymentLabel: 'Paid via owner account',
        positionLabel: 'Tenant-linked account',
        proofs: ['Owner payment receipt', 'Renter acknowledgment note'],
        notes: ['Rental occupancy confirmed.', 'Coordinate with owner for renewals.'],
        remarks: 'Rental occupancy is currently active.'
      };
    }

    if (status === 'Vacant') {
      return {
        ...house,
        occupancyStatus: 'Vacant',
        occupantType: 'Owner',
        status: 'vacant',
        residentName: 'No active occupant',
        leaseLabel: 'No active lease',
        paymentLabel: 'House is currently vacant',
        positionLabel: 'Vacant house record',
        proofs: ['No current payment proof linked', 'Awaiting next occupancy update'],
        notes: ['Vacancy logged by officer.', 'Wait for new occupancy update.'],
        remarks: 'House is currently vacant.'
      };
    }

    return {
      ...house,
      occupancyStatus: 'Owner Occupied',
      occupantType: 'Owner',
      status: 'paid',
      residentName: house.ownerName,
      leaseLabel: 'No active lease',
      paymentLabel: 'Paid for March 2026',
      positionLabel: 'Resident Account',
      proofs: ['Official receipt approved', 'Ledger updated successfully'],
      notes: ['Owner occupancy restored.', 'Resident account is in good standing.'],
      remarks: 'House is owner occupied.'
    };
  }

  private matchesFilters(house: HouseCard): boolean {
    const normalizedSearch = this.searchTerm.trim().toLowerCase();
    const matchesSearch =
      normalizedSearch.length === 0 ||
      `${house.block} ${house.lot} ${house.residentName}`.toLowerCase().includes(normalizedSearch);
    const matchesStatus = this.activeStatusFilter === 'all' || house.status === this.activeStatusFilter;
    const matchesOccupancy = this.activeOccupancyFilter === 'all' || house.occupantType === this.activeOccupancyFilter;

    return matchesSearch && matchesStatus && matchesOccupancy;
  }
}
