# Localized kinetic architecture, published through the same authored asset pipeline.
def kinetic_world(A,R,F,bays):
    box('ZE_RELAY_RoofSpine',(3.56,3.38,3.43),(4.31,.38,.18),'stone',F,.025)
    for wallName in ['WestShelter','FirstShield','SecondShield','EastShelter']:
        wall=bpy.data.objects['ZE_RELAY_'+wallName]
        for vertex in wall.data.vertices:
            if vertex.co.y < 2.55: vertex.co.z=min(vertex.co.z,2.65+.22*vertex.co.y)
        wall.data.update()
    for i,(x,w,front,back,z) in enumerate(bays):
        cx=x+w/2;hy=back-.12;hz=3.43+i*.06
        length=hy-front+.2;half=length*.53
        roof=group(f'ZE_KINETIC_RELAY_{i}',(cx,hy,hz),F)
        outline=[(-w*.49,.04),(w*.49,.04),(w*.49,-half+.14),(w*.36,-half),(-w*.46,-half)]
        poly('MineralRoofSkin',outline,0,.12,'stone',roof,.014)
        poly('EvergreenRoofSoffit',[(a*.91,b*.96) for a,b in outline],-.075,.073,'green',roof,.012)
        for side in [-1,1]:
            rail('RoofStructuralRib',(side*w*.37,-.04,-.09),(side*w*.37,-half+.05,-.09),.075,.11,'dark',roof)
        tip=group(f'ZE_KINETIC_RELAY_TIP_{i}',(0,-half,0),roof)
        rest=length-half
        poly('FoldedEave',[(-w*.46,.01),(w*.36,.01),(w*.43,-rest+.16),(w*.25,-rest),(-w*.37,-rest)],-.012,.082,'green',tip,.018)
        rail('EaveMineralArris',(-w*.37,-rest,.064),(w*.25,-rest,.064),.08,.055,'stone',tip)
        cylinder('FoldJoint',(0,0,-.015),.049,w*.86,'dark',tip,'X')
        cylinder('RoofBearing',(cx,hy,hz),.092,w+.18,'dark',F,'X')
        for side in [-1,1]:
            box('BearingCheek',(cx+side*(w/2+.045),hy,hz-.14),(.11,.28,.38),'stone',F,.018)
        roof.rotation_euler[0]=-.10;tip.rotation_euler[0]=.16
    # Two long index wings rise from paired bearings within the archival terrain.
    # Their stored folios remain attached throughout; nothing leaves this field.
    for row,(cx,width) in enumerate([(-5.20,1.04),(-4.04,1.04)],1):
        index=group(f'ZE_KINETIC_ARCHIVE_{row}',(cx,.94,1.17),A)
        length=2.21
        poly('IndexLeaf',[(-width/2,0),(width/2,0),(width/2,length-.18),(width*.31,length),(-width*.37,length),(-width/2,length-.20)],-.06,.11,'green',index,.018)
        for side in [-1,1]:
            rail('IndexMineralEdge',(side*(width/2-.04),.14,.065),(side*(width/2-.04),length-.19,.065),.063,.055,'stone',index)
            rail('IndexBackbone',(side*.36,.10,-.13),(side*.36,length-.15,-.13),.055,.12,'dark',index)
        for n in range(4):
            col=n if row==1 else 3-n
            folio=bpy.data.objects[f'ZE_ARCHIVE_Record_{row}_{col}']
            folio.parent=index;folio.location=(0,.32+n*.47,.086)
            folio.scale=(1.40,.66,1)
            rail('IndexPocket',(-.37,.14+n*.47,.075),(.37,.14+n*.47,.075),.027,.04,'dark',index)
        cylinder('IndexBearing',(cx,.94,1.17),.11,width+.28,'dark',A,'X')
        for side in [-1,1]:
            x=cx+side*(width/2+.04)
            blade('IndexStoneCheek',[(.66,.68),(1.57,.68),(1.57,1.09),(1.07,1.32),(.76,1.32)],x,.11,'stone',A)
            cylinder('IndexBearingCap',(x+.052,.94,1.17),.068,.12,'metal',A,'X')
        # A folded rear resting seat supports the leaf at its lowest angle.
        box('IndexRearSeat',(cx,2.85,1.78 if row==1 else 1.885),(width,.23,.22),'green',A,.02)
        index.rotation_euler[0]=.38 if row==1 else .43
    # Open reading wings reveal the judgment surface, with no record routing.
    for i,(x,side,w) in enumerate([(-3.37,1,.90),(-1.58,-1,.80)]):
        wing=group(f'ZE_KINETIC_REVIEW_{i}',(x,1.40,1.72),R)
        poly('ReadingWingFoot',[(0,-.13),(side*w,-.13),(side*w,.06),(0,.06)],0,.105,'dark',wing,.012)
        height=1.25 if i==0 else 1.03
        profile=[(0,0),(side*w,0),(side*w,.20),(side*w*.28,.20),(side*w*.28,height*.57),(side*w*.87,height*.57),(side*w*.68,height),(0,height)]
        panel=poly('ReadingWing',profile,0,.07,'green',wing,.016)
        for v in panel.data.vertices: v.co=Vector((v.co.x,-v.co.z,v.co.y))
        rail('ReadingWingSpine',(side*.055,-.11,.07),(side*.055,-.11,height-.04),.10,.12,'stone',wing)
        box('ReadingFoldReturn',(side*.10,.075,height*.46),(.19,.23,height*.9),'green',wing,.019)
        rail('ReadingCutArris',(side*w*.34,-.09,height*.60),(side*w*.80,-.09,height*.60),.055,.065,'stone',wing)
        rail('ReadingWingTop',(side*.11,-.10,height-.04),(side*w*.62,-.10,height-.04),.055,.045,'stone',wing)
        cylinder('ReadingWingBearing',(x,1.40,1.82),.075,.25,'dark',R)
        box('ReadingWingAnchor',(x,1.40,1.65),(.22,.27,.25),'stone',R,.025)
        wing.rotation_euler[2]=side*.17
