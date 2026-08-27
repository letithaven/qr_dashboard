import React from 'react';
import { useApp } from '../context/AppContext';
import { SubNavHeader } from '../components/layout/SubNavHeader';
import { 
  PresensiAktivitas, 
  AsupanNutrisi, 
  EtikaKebiasaan, 
  PerkembanganHolistik 
} from '../components/holistic';

export const JurnalHolistikView: React.FC = () => {
  const { getActiveSubTab, setActiveSubTab } = useApp();
  const currentSubTab = getActiveSubTab('Jurnal Holistik');

  return (
    <div className="space-y-6">
      {/* Sub Navigation Bar */}
      <SubNavHeader
        currentTab="Jurnal Holistik"
        activeSubTab={currentSubTab}
        onSelectSubTab={(subTabId) => setActiveSubTab('Jurnal Holistik', subTabId)}
      />

      {/* Sub Tab View Content */}
      {currentSubTab === 'presensi-aktivitas' && <PresensiAktivitas />}
      {currentSubTab === 'asupan-nutrisi' && <AsupanNutrisi />}
      {currentSubTab === 'etika-kebiasaan' && <EtikaKebiasaan />}
      {currentSubTab === 'perkembangan-holistik' && <PerkembanganHolistik />}
    </div>
  );
};
