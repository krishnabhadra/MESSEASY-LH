/* Replace these placeholders with the real roster before deployment.
   Use a unique, stable ID for every student. This file is public to browser visitors. */

// ==========================================
// MESS STUDENT DATABASE
// Consolidated Google Form Responses
// ==========================================

function makeRoom(yearPrefix, roomNo, names) {
  const roomId = String(roomNo).replace(/[^a-zA-Z0-9]/g, "");

  return {
    roomNo: String(roomNo),
    students: names.map((name, index) => ({
      id: `${yearPrefix}-${roomId}-${String(index + 1).padStart(3, "0")}`,
      name: name.trim()
    }))
  };
}

window.MESS_STUDENTS = {

  // ==========================================
  // SECOND YEAR
  // Inmate Room Allocation Form
  // ==========================================

  "Second Year": [

    makeRoom("S2", "108", [
      "Parvana Prajith EP",
      "Anusree Anilkumar",
      "Shamila Minna",
      "Farseena K M"
    ]),

    makeRoom("S2", "117", [
      "Jasmin PS",
      "Shamila V",
      "Malavika KP",
      "Meenakshi Praveen"
    ]),

    makeRoom("S2", "105", [
      "Keerthana TK",
      "Arppitha N",
      "Chathurya KR",
      "Vyshna K",
      "Anamika Harishkumar",
      "Swetha KR"
    ]),

    makeRoom("S2", "103", [
      "Chandra Girish K",
      "Revathy V",
      "Sreya R",
      "Arya J"
    ]),

    makeRoom("S2", "13", [
      "Jayasree KS",
      "Sreya Saji",
      "Abhirami O",
      "Sandra P"
    ]),

    makeRoom("S2", "116", [
      "Shahrathul Farha",
      "Jazah Shamsheer",
      "Rida Riyad TV",
      "Salwa Thasneema"
    ]),

    makeRoom("S2", "7", [
      "Devapriya S",
      "Athira VS",
      "Athira K",
      "Mushrifa Nasrin KP"
    ]),

    makeRoom("S2", "110", [
      "Fathima Febin"
    ]),

    makeRoom("S2", "101", [
      "Hridyalakshmi",
      "Saniya Paulose",
      "Archana Gavas",
      "Ajiya VS"
    ]),

    makeRoom("S2", "8", [
      "Deethika M",
      "Fidha Syed",
      "Fida KM",
      "Asna K"
    ]),

    makeRoom("S2", "107", [
      "Akhila V",
      "Athulya P",
      "Chandhana Chandran",
      "Sivani Sudheer"
    ]),

    makeRoom("S2", "12", [
      "Niranjana K",
      "Niranjini M",
      "Nandhana Suresh Kumar DK",
      "Krishnapriya UK"
    ]),

    makeRoom("S2", "104", [
      "Angel Rose Johnson",
      "Adithya K",
      "Archana PM",
      "Anusree Gopinath",
      "Anishka Prakash",
      "Athulya K",
      "Sneha Chandran"
    ]),

    makeRoom("S2", "1", [
      "Hridyalakshmi",
      "Archana Gavas",
      "Saniya Paulose",
      "Ajiya VS"
    ]),

    makeRoom("S2", "109", [
      "Chandana KJ",
      "Devadatha PS",
      "Devananda SP",
      "Anjana NS"
    ]),

    makeRoom("S2", "9", [
      "Archana T",
      "Devika Raj",
      "Hima Salim B",
      "Fathima Shiril"
    ]),

    makeRoom("S2", "106", [
      "Fathima Rinsha P",
      "Binsha K",
      "Nandhana VT",
      "Amritha P"
    ]),

    makeRoom("S2", "115", [
      "Devanandha PP",
      "Fathima Hamna PV",
      "Devika K",
      "Amritha S"
    ]),

    makeRoom("S2", "2", [
      "ChandanaDas M",
      "Arathy Vijay",
      "Fathima Ranna K",
      "Pavithra P"
    ]),

    makeRoom("S2", "3", [
      "Ashika Zia CP",
      "Gopika Vinod",
      "Sreelakshmi NS",
      "Vinaya Raj"
    ]),

    makeRoom("S2", "119", [
      "Archana Dileep",
      "Kripa Shivaraman",
      "Danika Johns",
      "Abina O"
    ]),

    makeRoom("S2", "118", [
      "Neha KN",
      "Vandhana S",
      "Krishnapriya AR",
      "Fathema Nehla"
    ]),

    makeRoom("S2", "11", [
      "Devananda S",
      "Sreekarthika Sivaji",
      "Manasa CK",
      "Sneha Menon"
    ]),

    makeRoom("S2", "14", [
      "Malavika Suresh",
      "Dhana Nadva MC",
      "Hanoona EP",
      "Thanha Mol"
    ]),

    makeRoom("S2", "10", [
      "Archana V",
      "Fida Sherin",
      "Ann Mary Albert",
      "Aani S"
    ]),

    makeRoom("S2", "D4", [
      "Anu Antony",
      "Olivia Bobbin",
      "Sreenanda SJ",
      "Sivani Sandeep",
      "Mariya Zacharias",
      "Hiba Fathima MK"
    ]),

    makeRoom("S2", "06", [
      "Shamly CK",
      "Diyana KP",
      "Manjary Krishna",
      "Diya Mirsha"
    ]),

    makeRoom("S2", "D5", [
      "Amrutha M",
      "Elishwa Dinna MA",
      "Sandra TU",
      "Safa CA",
      "Fahmidha VK"
    ])

  ],


  // ==========================================
  // THIRD YEAR
  // Copy of Inmate Room Allocation Form
  // ==========================================

  "Third Year": [

    makeRoom("S3", "15", [
      "Shreya PK",
      "Anagha Sasikumar",
      "Avani KS",
      "Sreya S"
    ]),

    makeRoom("S3", "31", [
      "Adithya P",
      "Ameesha VS",
      "Resika PP"
    ]),

    makeRoom("S3", "25", [
      "Esha Dileep",
      "Gouri Nanda S",
      "Maalavika A"
    ]),

    makeRoom("S3", "114", [
      "Dilna P",
      "Sruthymol O",
      "Athira P",
      "Galeena P Lesly"
    ]),

    makeRoom("S3", "26", [
      "Bhadra K",
      "Mysah Fathima T",
      "Gopika MS"
    ]),

    makeRoom("S3", "23", [
      "Alfiya N",
      "Ganga PS",
      "Neha V",
      "Shehla Thasny K"
    ]),

    makeRoom("S3", "19", [
      "Adithya Vijay",
      "Rinsana",
      "Rida Kareem",
      "Hamna Fathima"
    ]),

    makeRoom("S3", "16", [
      "Meeralakshmi S",
      "Fasmina TP",
      "Devika Jayaprakash",
      "Navami Menon"
    ]),

    makeRoom("S3", "112", [
      "Amina Sali",
      "Anjana NP",
      "Sreelakshmi Santhosh",
      "Fathima Lena K"
    ]),

    makeRoom("S3", "22", [
      "Athira KV",
      "Anchima KM",
      "Amrutha U",
      "Andrya Antony"
    ]),

    makeRoom("S3", "30", [
      "Nandana Biju",
      "Archana M",
      "Devika M"
    ]),

    makeRoom("S3", "21", [
      "Anushka Dileep",
      "Nandhana T Suresh",
      "Aswathi SR",
      "Naveena K"
    ]),

    makeRoom("S3", "20", [
      "Fathima Afraha KV",
      "Anagha P",
      "Gopika S"
    ]),

    makeRoom("S3", "18", [
      "Sona Susan Mathew",
      "Gopika Suresh E",
      "Aleena DA",
      "Akarsha D Bruce"
    ]),

    makeRoom("S3", "28", [
      "Amna Sherin",
      "Anna Rose",
      "Ayisha Rifa"
    ]),

    makeRoom("S3", "27", [
      "Amritha Manoj",
      "Uma OR",
      "Sneha Jithesh"
    ]),

    makeRoom("S3", "102", [
      "Aiswarya Sankar",
      "Janeeva",
      "Anumitha",
      "Nandhana VS"
    ]),

    makeRoom("S3", "D32", [
      "Ardra AR",
      "Aiswarya MP",
      "Nayana PS",
      "Nandana PS",
      "Ann Maria George",
      "Swetha Giri"
    ]),

    makeRoom("S3", "111", [
      "Essabella C Jose",
      "Diya VS",
      "Ayana C",
      "Shivani Vasudevan"
    ]),

    makeRoom("S3", "24", [
      "Anulakshmi C",
      "Arunima N",
      "Afrin Asif"
    ]),

    makeRoom("S3", "113", [
      "Saniya George",
      "Fathima Shahada TP",
      "Fahima Shihab",
      "Anjali Krishna K"
    ])

  ],


  // ==========================================
  // FOURTH YEAR
  // 4th Year Responses
  // ==========================================

  "Fourth Year": [

    makeRoom("S4", "135", [
      "Athira M",
      "Fiza P F",
      "Nandana Krishnadas"
    ]),

     makeRoom("S4", "133", [
      "Bhadra",
      "Archana",
      "Bliss"
    ]),

    makeRoom("S4", "134", [
      "Aiswarya G",
      "Ameesha KG",
      "Lekshmi Hari"
    ]),

    makeRoom("S4", "122", [
      "Afla",
      "Fathima Saana"
    ]),

    makeRoom("S4", "132", [
      "Kavya",
      "Anargha",
      "Chaithra EK"
    ]),

    makeRoom("S4", "29", [
      "Vismaya Kavya",
      "Varsha Menon",
      "Anamika K",
      "Sithara Rajendran"
    ]),

    makeRoom("S4", "124", [
      "Rasha",
      "Sneha",
      "Rinsha"
    ]),

    makeRoom("S4", "130", [
      "Vismaya P",
      "Amjum Shareef AS",
      "Gopika MV"
    ]),

    makeRoom("S4", "137", [
      "Sandra H Menon",
      "Ardhra Raghu",
      "Shahma"
    ]),

    makeRoom("S4", "120", [
      "Parvathi Madhusoodanan",
      "Lakshmi CR",
      "Mahima Girish"
    ]),

    makeRoom("S4", "131", [
      "Chaithra S",
      "Aleena Modavankulavan",
      "Anjana CA"
    ]),

    makeRoom("S4", "17", [
      "Shamna PV",
      "Hasna Sherin K"
    ]),

    makeRoom("S4", "125", [
      "Akhila PS",
      "Aleena KR",
      "Anaswara Saligramathil"
    ]),

    makeRoom("S4", "138", [
      "Divyasree M",
      "Neeraja Suresh",
      "Sandhra PS"
    ]),

    makeRoom("S4", "128", [
      "Avathifa",
      "Bhaghyalakshmi",
      "Fathima Hala"
    ]),

    makeRoom("S4", "123", [
      "Arundhathi AB",
      "Jismaria Johnson"
    ]),
    makeRoom("S4", "126", [
      "Riya",
      "Vrinda",
      "Abhinadha"
    ]),

    makeRoom("S4", "136", [
      "Ajanya PK",
      "Abhirami M",
      "Uthara Menon"
    ]),

    makeRoom("S4", "121", [
      "Fathima Abdullah",
      "Fathima Sahala",
      "Harsishma Haridas"
    ]),

    makeRoom("S4", "129", [
      "Hrudhya P",
      "Sarga M",
      "Amina Sharbath"
    ]),

    makeRoom("S4", "127", [
      "Darshana M",
      "Muhsina KK",
      "Lakshmi KS"
    ])

  ]

};

