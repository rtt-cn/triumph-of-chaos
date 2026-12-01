"use strict"
// Counter art from TofC_v2.1_r2/buildFile. Each line names its Vassal PieceSlot gpid.
// Values are the base image followed by the alternate face when the slot supplies one.
const counterArt = {
  eventVariants: {
    "action-red-17:Cavalry corps 2": ["Red-C-Kon Cav 2.png", "Red-Corps-KON2-F.png"], // 1192
    "action-red-17:Cavalry corps 3": ["Red-C-Kon Cav 3.png", "Red-Corps-KON3-F.png"], // 1193
  },
  opening: {
    "RcFE5": ["Red-C-FE5.png", "FE Red-Corps-5-F.png"], // 1039
    "RcFE6": ["Red-C-FE6.png", "FE Red-Corps-6-F.png"], // 1040
    "Ra (1)": ["Red-A-1.png", "Red-A-1-F.png"], // 1076
    "Ra (2)": ["Red-A-2.png", "Red-A-2-F.png"], // 1077
    "Ra (3)": ["Red-A-3.png", "Red-A-3-F.png"], // 1078
    "Ra4": ["Red-A-4.png", "Red-A-4-F.png"], // 1079
    "Ra5": ["Red-A-5.png", "Red-A-5-F.png"], // 1080
    "Ra6": ["Red-A-6.png", "Red-A-6-F.png"], // 1081
    "Ra7": ["Red-A-7.png", "Red-A-7-F.png"], // 1082
    "Ra8": ["Red-A-8.png", "Red-A-8-F.png"], // 1083
    "Ra9": ["Red-A-9.png", "Red-A-9-F.png"], // 1084
    "Ra10": ["Red-A-10.png", "Red-A-10-F.png"], // 1085
    "Ra11": ["Red-A-11.png", "Red-A-11-F.png"], // 1086
    "Ra12": ["Red-A-12.png", "Red-A-12-F.png"], // 1087
    "Lenin (backside – wounded)": ["Red-L-Lenin.png", "Red-L-Lenin-F.png"], // 1112
    "Trotsky": ["Red-L-Trotsky.png", "Red-L-Trotsky-F.png"], // 1113
    "Stalin": ["Red-L-Stalin.png", "Red-L-Stalin-F.png"], // 1114
    "RcMurv": ["Red-C-Murv.png", "Red-Corps-Murv-F.png"], // 1135
    "Rc1": ["Red-C-1.png", "Red-Corps-1-F.png"], // 1136
    "Rc2": ["Red-C-2.png", "Red-Corps-2-F.png"], // 1137
    "Rc3": ["Red-C-3.png", "Red-Corps-3-F.png"], // 1138
    "Rc4": ["Red-C-4.png", "Red-Corps-4-F.png"], // 1139
    "Rc5": ["Red-C-5.png", "Red-Corps-5-F.png"], // 1140
    "Rc6": ["Red-C-6.png", "Red-Corps-6-F.png"], // 1141
    "Rc7 (note: setup info on counter incorrect)": ["Red-C-7.png", "Red-Corps-7-F.png"], // 1142
    "Rc8": ["Red-C-8.png", "Red-Corps-8-F.png"], // 1143
    "Rc9": ["Red-C-9.png", "Red-Corps-9-F.png"], // 1144
    "Rc10": ["Red-C-10.png", "Red-Corps-10-F.png"], // 1145
    "Rc11": ["Red-C-11.png", "Red-Corps-11-F.png"], // 1146
    "Rc12": ["Red-C-12.png", "Red-Corps-12-F.png"], // 1147
    "Rc13": ["Red-C-13.png", "Red-Corps-13-F.png"], // 1148
    "Rc14": ["Red-C-14.png", "Red-Corps-14-F.png"], // 1149
    "Rc15": ["Red-C-15.png", "Red-Corps-15-F.png"], // 1150
    "Rc16": ["Red-C-16.png", "Red-Corps-16-F.png"], // 1151
    "Rc17": ["Red-C-17.png", "Red-Corps-17-F.png"], // 1152
    "Rc18": ["Red-C-18.png", "Red-Corps-18-F.png"], // 1153
    "Rc19": ["Red-C-19.png", "Red-Corps-19-F.png"], // 1154
    "Rc20": ["Red-C-20.png", "Red-Corps-20-F.png"], // 1155
    "Latvian Rifle Corps 1": ["Red-C-Lat1.png", "Red-Corps-Lat1-F.png"], // 1194
    "Latvian Rifle Corps 2": ["Red-C-Lat 2.png", "Red-Corps-Lat2-F.png"], // 1195
    "Latvian Rifle Corps 3": ["Red-C-Lat 3.png", "Red-Corps-Lat3-F.png"], // 1196
    "Krasnov": ["DonCos-L-Krasnov.png", "DonCos-L-Krasnov-F.png"], // 1548
    "Don North Army": ["DonCos-A-DonNorth.png", "DonCos-A-DonNorth-F.png"], // 1551
    "Don South Army": ["DonCos-A-DonSo.png", "DonCos-A-DonSo-F.png"], // 1552
    "Don Cavalry Army": ["DonCos-A-DonCav.png", "DonCos-A-DonCav-F.png"], // 1553
    "Don c1": ["W-Don-C-1.png", "W-DC-Corps-1-F.png"], // 1555
    "Si a (1)": ["Sib-A-Sib1.png", "Sib-A-Sib1-F.png"], // 1564
    "Si a (2)": ["Sib-A-Sib2.png", "Sib-A-Sib2-F.png"], // 1565
    "Si c1": ["W-Sib-C-1.png", "W-Sib-Corps-1-F.png"], // 1570
    "Si c2": ["W-Sib-C-2.png", "W-Sib-Corps-2-F.png"], // 1571
    "Si c3": ["W-Sib-C-3.png", "W-Sib-Corps-3-F.png"], // 1572
    "Si c4": ["W-Sib-C-4.png", "W-Sib-Corps-4-F.png"], // 1573
    "Si Oren a (1)": ["SibCos-A-Oren1.png", "SibCos-A-Oren1-F.png"], // 1581
    "Si Cos c1": ["W-SibCos-C-1.png", "W-SiCos-Corps-1-F.png"], // 1585
    "Si Cos 2": ["W-SibCos-C-2.png", "W-SiCos-Corps-2-F.png"], // 1586
    "Si Cos 3": ["W-SibCos-C-3.png", "W-SiCos-Corps-3-F.png"], // 1587
    "Si Cos Cav c1": ["W-SibCos-Cav-1.png", "W-SiCos-Corps-Cav1-F.png"], // 1589
    "Denikin": ["AFSR-L-Denikin copy.png", "AFSR-L-Denikin-F.png"], // 1591
    "Volunteer a1": ["AFSR-A-Vol1.png", "AFSR-A-Vol1-F.png"], // 1594
    "Volunteer a2": ["AFSR-A-Vol2.png", "AFSR-A-Vol2-F.png"], // 1595
    "Volunteer a3": ["AFSR-A-Vol3.png", "AFSR-A-Vol3-F.png"], // 1596
    "AFSR elite c1": ["W-AFSR-C-e1.png", "W-AFSR-Corps-e1-F.png"], // 1600
    "AFSR elite c2": ["W-AFSR-C-e2.png", "W-AFSR-Corps-e2-F.png"], // 1601
    "AFSR c1": ["W-AFSR-C-1.png", "W-AFSR-Corps-1-F.png"], // 1605
    "AFSR c2": ["W-AFSR-C-2.png", "W-AFSR-Corps-2-F.png"], // 1606
    "Tsar (on Arrested! side)": ["W-Rom-L-Tsar-A .png", "W-Rom-L-Tsar-R .png"], // 1620
    "Austrian Army a2": ["CP-Aus-A-Aus1.png", "CP-Aus-A-Aus1-F.png"], // 1673
    "Austrian c1": ["CP-AH-c1.png", "CP-AH-Corps1-F.png"], // 1674
    "Austrian c2": ["CP-AH-c2.png", "CP-AH-Corps2-F.png"], // 1675
    "Eichorn": ["CP-Ge-L-Eichhorn.png", "CP-Ge-L-Eichhorn-F.png"], // 1676
    "German Army a8A": ["CP-Ge-A-8A.png", "CP-Ge-A-8A-F.png"], // 1677
    "8B": ["CP-Ge-A-8B.png", "CP-Ge-A-8B-F.png"], // 1678
    "German Army a9A": ["CP-Ge-A-9A.png", "CP-Ge-A-9A-F.png"], // 1679
    "a9B": ["CP-Ge-A-9B.png", "CP-Ge-A-9B-F.png"], // 1680
    "German Army a10A": ["CP-Ge-A-10A.png", "CP-Ge-A-10A-F.png"], // 1681
    "a10B": ["CP-Ge-A-10B.png", "CP-Ge-A-10B-F.png"], // 1682
    "German a Group Kyiv": ["CP-Ge-A-GrpKyv.png", "CP-Ge-A-GrpKyv-F.png"], // 1684
    "German cShock": ["CP-GE-C-Shock.png", "CP-GE-Shock-F.png"], // 1685
    "German c1": ["CP-GE-c1.png", "CP-GE-Corps-1-F.png"], // 1686
    "German c2": ["CP-GE-c2.png", "CP-GE-Corps-2-F.png"], // 1687
    "German c3": ["CP-GE-c3.png", "CP-GE-Corps-3-F.png"], // 1688
    "German c4": ["CP-GE-c4.png", "CP-GE-Corps-4-F.png"], // 1689
    "German c5": ["CP-GE-c5.png", "CP-GE-Corps-5-F.png"], // 1690
    "Turkish Army": ["CP-Tur-A-Tur1.png", "CP-Tur-A-Tur1-F.png"], // 1691
    "Turkish c1": ["CP-TU-c1.png", "CP-TU-Corps-1-F.png"], // 1692
    "Syrovy": ["CL-L-Syrovy.png", "Syrovy copy.png"], // 1693
    "Czech Legion a1": ["CL-A-CZ1.png", "CL-A-CZ1-F.png"], // 1694
    "Czech Legion a2": ["CL-A-CZ2.png", "CL-A-CZ2-F.png"], // 1695
    "Czech Legion a3": ["CL-A-CZ3.png", "CL-A-CZ3-F.png"], // 1696
    "c1": ["CL-C-1.png", "CL-Corps-1-F.png"], // 1700
    "Czech Legion corps c2": ["CL-C-2.png", "CL-Corps-2-F.png"], // 1701
    "Czech Legion c3": ["CL-C-3.png", "CL-Corps-3-F.png"], // 1702
    "Czech Legion c5": ["CL-C-5.png", "CL-Corps-5-F.png"], // 1704
    "Kappel": ["SR-L-Kappel.png", "SR-L-Kappel-F.png"], // 1815
    "SR aKU1": ["SR-A-KU1-White.png", "SR-A-KU1-White-F.png"], // 1816
    "SR aKU2": ["SR-A-KU2-White.png", "SR-A-KU2-Red.png"], // 1817
    "SR aURR": ["SR-A-URR-White.png", "SR-A-URR-Red.png"], // 1818
    "SRc1": ["SR-C-1.png", "SR-C-1-W.png"], // 1819
    "SR c2": ["SR-C-2.png", "SR-C-2-W.png"], // 1820
    "SR c3": ["SR-C-3.png", "SR-C-3-W.png"], // 1821
    "SR c4": ["SR-C-4.png", "SR-C-4-W.png"], // 1822
    "SR cCAV": ["SR-C-Cav 1.png", "SR-C-Cav 1-W.png"], // 1823
    "SR cBakhir": ["SR-C-Bakhir.png", "SR-C-Bakhir-W.png"], // 1824
    "IGSR TRAIN (WHITE side)": ["Mkr-IGSR copy.png", "Mkr-IGSR-F.png"], // 1825
    "W FE c4": ["W-FE-C-4.png", "FE Grn-Corps-4-F.png"], // 2522
    "W FE c5": ["W-FE-C-5.png", "FE Grn-Corps-5-F.png"], // 2523
    "W FE c6": ["W-FE-C-6.png", "FE Grn-Corps-6-F.png"], // 2524
  },
  reinforcements: {
    "51st Division": ["Red-C-51st.png", "Red-Corps-51st-F.png"], // 170
    "14th Army": ["Red-A-14.png", "Red-A-14-F.png"], // 171
    "Budyenny": ["Red-L-Budyenny.png", "Red-L-Budyenny-F.png"], // 173
    "Cavalry Army 3": ["Red-A-Cav3.png", "Red-A-Cav3-F.png"], // 175
    "Cavalry Army 4": ["Red-A-Cav4.png", "Red-A-Cav4-F.png"], // 176
    "CHEKA corps 2": ["Red-Cheka-2.png", "Red-Corps-Cheka2-F.png"], // 177
    "CHEKA RES": ["Red-A-Cheka1.png", "Red-A-Cheka-F.png"], // 178
    "Ghai-Khan": ["Red-L-GaiKhan.png", "Red-L-GaiKhan-F.png"], // 181
    "Infantry brigade": ["Red-C-KonInf .png", "Red-Corps-F.png"], // 183
    "Konarmiia Army 1": ["Red-A-Kon1.png", "Red-A-Kon1-F.png"], // 189
    "Konarmiia Army 2": ["Red-A-Kon2.png", "Red-A-Kon2-F.png"], // 190
    "Moskva Army": ["Red-A-Moskva.png", "Red-A-Moskva-F.png"], // 193
    "Petrograd Army": ["Red-A-Petro.png", "Red-A-Petro-F.png"], // 194
    "Steel Division": ["Red-C-Steel.png", "Red-Corps-Steel-F.png"], // 196
    "RED Turkistan Army": ["Red-A-Turk.png", "Red-A-Turk-F.png"], // 198
    "RED Ukraine Army 1": ["Red-A-Ukr1.png", "Red-A-Ukr1-F.png"], // 200
    "RED Ukraine Army 2": ["Red-A-Ukr2.png", "Red-A-Ukr2-F.png"], // 201
    "RED Ukraine Army 3": ["Red-A-Ukr3.png", "Red-A-Ukr3-F.png"], // 202
    "Western Army": ["Red-A-West.png", "Red-A-West-F.png"], // 204
    "Zhukov": ["Red-L-Zhukov.png", "Red-L-Zhukov-F.png"], // 205
    "People's Army 1": ["Red-A-PA1.png", "Red-A-PA1-F.png"], // 255
    "People's Army 2": ["Red-A-PA2.png", "Red-A-PA2-F.png"], // 256
    "People's Army 3": ["Red-A-PA3.png", "Red-A-PA3-F.png"], // 257
    "People's Army 4": ["Red-A-PA4.png", "Red-A-PA4-F.png"], // 258
    "Army 15": ["Red-A-15.png", "Red-A-15-F.png"], // 259
    "People's Army 5": ["Red-A-PA5.png", "Red-A-PA5-F.png"], // 579
    "People's Army 6": ["Red-A-PA6.png", "Red-A-PA6-F.png"], // 580
    "Republic Army 1": ["Red-A-Repub1.png", "Red-A-Repub1-F.png"], // 586
    "Republic Army 2": ["Red-A-Repub2.png", "Red-A-Repub2-F.png"], // 587
    "Republic Army 3": ["Red-A-Repub3.png", "Red-A-Repub3-F.png"], // 588
    "Republic Army 4": ["Red-A-Repub4.png", "Red-A-Repub4-F.png"], // 589
    "CHEKA corps 3": ["Red-Cheka-3.png", "Red-Corps-Cheka3-F.png"], // 950
    "CHEKA corps 1": ["Red-Cheka-1.png", "Red-Corps-Cheka1-F.png"], // 951
    "RED Mongolian Army": ["Mong-A-Red1.png", "Mong-A-Red1-F.png"], // 1001
    "RED Far East partisan 1": ["Red-C-FE1.png", "FE Red-Corps-1-F.png"], // 1035
    "RED Far East partisan 2": ["Red-C-FE2.png", "FE Red-Corps-2-F.png"], // 1036
    "RED Far East partisan 3": ["Red-C-FE3.png", "FE Red-Corps-3-F.png"], // 1037
    "RED Far East Army": ["Red-A-IA-FarEast.png", "Red-IA-Army-FarEast-F.png"], // 1176
    "Kuban army": ["Red-A-IA-Kubano.png", "Red-IA-Army-Kubano-F.png"], // 1177
    "South Urals Army": ["Red-A-IA-SUrals.png", "Red-IA-Army-SUrals-F.png"], // 1178
    "Cavalry corps 1": ["Red-C-Cav1.png", "Red-Corps-Cav1-F.png"], // 1186
    "Cavalry corps 2": ["Red-C-Cav 2.png", "Red-Corps-Cav2-F.png"], // 1188
    "Cavalry corps 3": ["Red-C-Cav 3.png", "Red-Corps-Cav3-F.png"], // 1189
    "Konarmiia corps 1": ["Red-C-Kon Cav 1.png", "Red-Corps-KON1-F.png"], // 1191
    "Kolchak": ["Sib-L-Kolchak.png", "Sib-L-Kolchak-F.png"], // 1561
    "Siberian Army 3": ["Sib-A-Sib3.png", "Sib-A-Sib3-F.png"], // 1566
    "Siberian Army 4": ["Sib-A-Sib4.png", "Sib-A-Sib4-F.png"], // 1567
    "Urals Army": ["Sib-A-Urals.png", "Sib-A-Urals-F.png"], // 1568
    "West Army": ["Sib-A-West.png", "Sib-A-West-F.png"], // 1569
    "Khanzhin": ["SibCos-L-Khanzhin.png", "SibCos-L-Khanzhin-F.png"], // 1579
    "Siberian Cossack Oren Army 2": ["SibCos-A-Oren2.png", "SibCos-A-Oren2-F.png"], // 1582
    "Siberian Cossack Oren Army 3": ["SibCos-A-Oren3.png", "SibCos-A-Oren3-F.png"], // 1583
    "Mai-Maevski": ["AFSR-L-MaiMaevsky copy.png", "MaiMaevski copy.png"], // 1592
    "Wrangel": ["AFSR-L-Wrangel copy.png", "AFSR-L-Wrangel-F.png"], // 1593
    "Yudenich": ["NW-L-Yudenitch.png", "NW-L-Yudenitch-F.png"],
    "VOL Army 4": ["AFSR-A-Vol4.png", "AFSR-A-Vol4-F.png"], // 1597
    "VOL Cavalry Army 2": ["AFSR-A-Cav2.png", "AFSR-A-Cav2-F.png"], // 1599
    "Shock Division": ["W-AFSR-Shock.png", "W-AFSR-Corps-Shock-F.png"], // 1602
    "Shkuro Wolves cavalry corps": ["W-AFSR-Shkuro-1.png", "W-AFSR-Corps-Shkuro1-F.png"], // 1603
    "NW Army 1": ["NW-A-NW1.png", "NW-A-NW1-F.png"], // 1616
    "NW Army 2": ["NW-A-NW2.png", "NW-A-NW2-F.png"], // 1617
    "NW corps 1": ["W-NW-C-1.png", "W-NW-Corps-1-F.png"], // 1618
    "NW corps 2": ["W-NW-C-2.png", "W-NW-Corps-2-F.png"], // 1619
    "Tokmakov": ["IA-L-Tokmakov.png", "IA-L-Tokmakov-F.png"], // 1624
    "Karelian Army": ["IA-A-Karelia copy.png", "IA-A-Karelia-F.png"], // 1625
    "Izhevsk Army": ["Sib-A-IA-Izhevsk.png", "Sib-A-IA-Izhevsk-F.png"], // 1626
    "Kronstadt Army 1": ["Kron-A-Kron1.png", "Kron-A-Kron1-F.png"], // 1627
    "Kronstadt Army 2": ["Kron-A-Kron2 copy.png", "Kron-A-Kron2-F.png"], // 1628
    "Antonov Army 1": ["Sib-A-IA-Ant1.png", "Sib-A-IA-Ant1-F.png"], // 1630
    "Antonov Army 2": ["Sib-A-IA-Ant2.png", "Sib-A-IA-Ant2-F.png"], // 1631
    "Ungern Army": ["FE-Ungern-A.png", "FE-Ungern-A-F.png"], // 1632
    "Prometheus 1": ["AFSR-A-Prom1.png", "AFSR-A-Prom1-F.png"], // 1633
    "von der Goltz": ["NW-L-vdGoltz .png", "NW-L-vdGoltz-F.png"], // 1634
    "VDG Army 1": ["W-NW-vdG-Army-1.png", "W-NW-vdG-Army-1-F.png"], // 1635
    "VDG Army 2": ["W-NW-vdG-Army-2.png", "W-NW-vdG-Army-2-F.png"], // 1636
    "VDG corps 1": ["W-NW-C-VDG1.png", "NW-vdG-Corps-1-F.png"], // 1637
    "VDG corps 2": ["W-NW-C-VDG2.png", "NW-vdG-Corps-2-F.png"], // 1638
    "Haller Army 1": ["Pol-A-Hal1.png", "Pol-A-Hal1-F.png"], // 1652
    "Haller Army 2": ["Pol-A-Hal2.png", "Pol-A-Hal2-F.png"], // 1653
    "Haller Army 3": ["Pol-A-Hal3.png", "Pol-A-Hal3-F.png"], // 1654
    "Green 1": ["Grn-C-1.png", "Grn-Corps-1-F.png"], // 1713
    "Green 2": ["Grn-C-2.png", "Grn-Corps-2-F.png"], // 1714
    "Green 3": ["Grn-C-3.png", "Grn-Corps-3-F.png"], // 1715
    "Green 4": ["Grn-C-4.png", "Grn-Corps-4-F.png"], // 1716
    "Latvia 2nd Army": ["Balt-Latv-A-Latv2.png", "Balt-Lat-A-2-F.png"], // 1719
    "Latvia 2nd corps": ["Balt-Lat-C-2.png", "Balt-Lat-Corps-2-F.png"], // 1721
    "Lithuania 2nd Army": ["Balt-Lith-A-Lith2.png", "Balt-Lith-A-2-F.png"], // 1723
    "Lithuania 2nd corps": ["Balt-Lith-C-2.png", "Balt-Lith-Corps-2-F.png"], // 1725
    "Estonia 2nd Army": ["Balt-Est-A-Est2.png", "Balt-Est-A-2-F.png"], // 1727
    "Estonia 2nd corps": ["Balt-Est-C-2.png", "Balt-Est-Corps-2-F.png"], // 1729
    "Turkistan Army 3": ["RR-Turk-A-Turk3.png", "RR-Turk-A-Turk3-F.png"], // 1740
    "Turkistan Army 4": ["RR-Turk-A-Turk4.png", "RR-Turk-A-Turk4-F.png"], // 1741
    "Finnish Army 3": ["Fin-A-Fin3.png", "Fin-A-Fin3-F.png"], // 1747
    "Finnish Army 4": ["Fin-A-Fin4.png", "Fin-A-Fin4-F.png"], // 1748
    "Ironside": ["WP-Brit-L-Ironside.png", "WP-Brit-L-Ironside-F.png"], // 1792
    "RBEF Army 1": ["WP-Brit-A-RBEF1.png", "WP-Brit-A-RBEF1-F.png"], // 1793
    "SBL Army": ["WP-Brit-A-SBL.png", "WP-Brit-A-SBL-F.png"], // 1795
    "NREF Army": ["WP-Brit-A-NRRF.png", "WP-Brit-A-NRRF-F.png"], // 1796
    "WHITE Far East partisan 1": ["W-FE-C-1.png", "FE Grn-Corps-1-F.png"], // 2519
    "WHITE Far East partisan 2": ["W-FE-C-2.png", "FE Grn-Corps-2-F.png"], // 2520
    "WHITE Far East partisan 3": ["W-FE-C-3.png", "FE Grn-Corps-3-F.png"], // 2521
    "RED corps 24": ["Red-C-24.png", "Red-Corps-24-F.png"], // 2530
    "RED corps 25": ["Red-C-25.png", "Red-Corps-25-F.png"], // 2531
    "RED corps 26": ["Red-C-26.png", "Red-Corps-26-F.png"], // 2532
    "AFSR Cavalry Corps 2": ["W-AFSR-Cav-2.png", "W-AFSR-Corps-cav2-F.png"], // 2534
  },
}

if (typeof module !== "undefined") module.exports = counterArt
