<?php
/* ================================================================
   DELIVERY ZONES — ACT4 Cameroon
   Shop: Rue 1.075, Yaoundé
   ================================================================ */

 $shop_lat  = 3.8480;
 $shop_lng  = 11.5021;
 $shop_address = "Rue 1.075, Yaoundé, Cameroun";

 $delivery_zones = array(

    'yaounde-centre' => array(
        'name'        => 'Yaoundé Centre-Ville',
        'areas'       => 'Bastos, Centre-ville, Nlongkak, Quartier du Lac, Hippodrome, Tsinga, Ekoudou, Briqueterie, Mokolo',
        'max_distance'=> 3,
        'price'       => 0,
        'days'        => 'Same day',
        'icon'        => 'fa-bolt',
        'color'       => '#22d3ee',
    ),
    'yaounde-peri' => array(
        'name'        => 'Yaoundé Périphérique',
        'areas'       => 'Biyem-Assi, Ekounou, Ngousso, Mendong, Kondengui, Nsimalen, Awae, Omnisport, Nkolbisson, Efoulan, Madagascar, Obili, Messa',
        'max_distance'=> 15,
        'price'       => 500,
        'days'        => '1-2 jours',
        'icon'        => 'fa-truck',
        'color'       => '#60a5fa',
    ),
    'yaounde-eloigne' => array(
        'name'        => 'Yaoundé Banlieue',
        'areas'       => 'Mfou, Obala, Soa, Olonzain, Mbankomo, Nkolbisson, Ntui, Batschenga, Saa',
        'max_distance'=> 50,
        'price'       => 1000,
        'days'        => '2 jours',
        'icon'        => 'fa-truck-fast',
        'color'       => '#a78bfa',
    ),
    'centre' => array(
        'name'  => 'Région du Centre',
        'areas' => 'Mbalmayo, Bafia, Nanga-Eboko, Eséka, Akonolinga, Monatélé, Ntui, Batchenga, Okola, Makak, Ngomedzap',
        'price' => 1500,
        'days'  => '2-3 jours',
        'icon'  => 'fa-truck-fast',
        'color' => '#a78bfa',
        // Expanded to cover full Centre region outside Yaoundé
        'bounds'=> array(3.0, 5.5, 10.5, 13.5),
    ),
    'littoral' => array(
        'name'  => 'Région du Littoral',
        'areas' => 'Douala, Bonabéri, Edéa, Nkongsamba, Dizangue, Melong, Loum, Manoka, Mouanko, Yabassi',
        'price' => 2000,
        'days'  => '2-3 jours',
        'icon'  => 'fa-truck-fast',
        'color' => '#818cf8',
        // Expanded — covers Douala area down to Edéa, up to Nkongsamba
        'bounds'=> array(3.5, 5.5, 9.0, 10.8),
    ),
    'south' => array(
        'name'  => 'Région du Sud',
        'areas' => 'Ebolowa, Sangmélima, Kribi, Campo, Lolodorf, Ambam, Djoum, Mintom, Oveng, Akom II',
        'price' => 2500,
        'days'  => '3-4 jours',
        'icon'  => 'fa-truck-ramp-box',
        'color' => '#c084fc',
        // Expanded — full South region
        'bounds'=> array(1.5, 4.0, 9.5, 13.0),
    ),
    'west' => array(
        'name'  => "Région de l'Ouest",
        'areas' => 'Bafoussam, Dschang, Bafang, Mbouda, Foumban, Bangangté, Foumbot, Békoko, Koutaba, Penka-Michel',
        'price' => 2500,
        'days'  => '3-4 jours',
        'icon'  => 'fa-truck-ramp-box',
        'color' => '#c084fc',
        // Expanded — full West region
        'bounds'=> array(4.5, 6.8, 9.0, 11.5),
    ),
    'southwest' => array(
        'name'  => 'Région du Sud-Ouest',
        'areas' => 'Buea, Limbe, Tiko, Kumba, Mamfé, Mutengene, Mbonge, Ekondo-Titi, Fontem, Wum (Bakundu)',
        'price' => 3000,
        'days'  => '3-5 jours',
        'icon'  => 'fa-truck-ramp-box',
        'color' => '#e879f9',
        // Expanded — full Southwest region
        'bounds'=> array(4.0, 7.0, 8.5, 10.5),
    ),
    'northwest' => array(
        'name'  => 'Région du Nord-Ouest',
        'areas' => 'Bamenda, Kumbo, Wum, Nkwen, Ndop, Bali, Bafut, Kom, Nso, Oku, Jakiri',
        'price' => 3500,
        'days'  => '4-5 jours',
        'icon'  => 'fa-truck-ramp-box',
        'color' => '#f0abfc',
        // Expanded — full Northwest region
        'bounds'=> array(5.0, 7.5, 9.0, 11.0),
    ),
    'adamawa' => array(
        'name'  => "Région de l'Adamaoua",
        'areas' => 'Ngaoundéré, Meiganga, Tibati, Banyo, Tignère, Djohong, Ngaoundal, Galim, Bankim, Mayo-Baléo',
        'price' => 4500,
        'days'  => '5-7 jours',
        'icon'  => 'fa-box',
        'color' => '#f9a8d4',
        // Expanded — full Adamawa region
        'bounds'=> array(5.5, 8.5, 11.5, 15.0),
    ),
    'east' => array(
        'name'  => "Région de l'Est",
        'areas' => 'Bertoua, Abong-Mbang, Yokadouma, Lomié, Dimako, Doumé, Batouri, Garoua-Boulaï, Kongo, Gari-Gombo',
        'price' => 4000,
        'days'  => '5-7 jours',
        'icon'  => 'fa-box',
        'color' => '#f472b6',
        // Expanded — full East region
        'bounds'=> array(2.5, 6.5, 12.0, 16.0),
    ),
    'north' => array(
        'name'  => 'Région du Nord',
        'areas' => 'Garoua, Guider, Lagdo, Tcholliré, Pitoa, Poli, Figuil, Rey-Bouba, Touboro, Mokolo',
        'price' => 5000,
        'days'  => '5-7 jours',
        'icon'  => 'fa-box',
        'color' => '#fb7185',
        // Expanded — full North region
        'bounds'=> array(7.0, 10.8, 12.5, 15.8),
    ),
    'far-north' => array(
        'name'  => "Région de l'Extrême-Nord",
        'areas' => 'Maroua, Kousseri, Yagoua, Mokolo, Kaele, Yoko, Koumogo, Hile-Alifa, Makari, Blangoua',
        'price' => 5500,
        'days'  => '6-8 jours',
        'icon'  => 'fa-box',
        'color' => '#fb923c',
        // Expanded — full Far North region
        'bounds'=> array(9.5, 13.6, 12.5, 15.6),
    ),
);

function get_delivery_zone($zone_id) {
    global $delivery_zones;
    return isset($delivery_zones[$zone_id]) ? $delivery_zones[$zone_id] : null;
}