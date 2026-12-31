/* Shared display-level school-name expansion for The Cover Window stories indexes. */
(function(){
  // Reader-facing school names. Feed data, slugs and link destinations stay unchanged.
  // UCLA, UCF, UTSA and Ole Miss are approved display names.
  var SCHOOL_NAMES = {
      "SMU": "Southern Methodist",
      "USC": "Southern California",
      "BYU": "Brigham Young",
      "LSU": "Louisiana State",
      "FAU": "Florida Atlantic",
      "USF": "South Florida",
      "UNC": "North Carolina",
      "CMU": "Central Michigan",
      "UNLV": "Nevada-Las Vegas",
      "TCU": "Texas Christian",
      "UTEP": "Texas-El Paso",
      "FIU": "Florida International",
      "UAB": "Alabama-Birmingham",
      "NIU": "Northern Illinois",
      "ECU": "East Carolina",
      "MTSU": "Middle Tennessee",
      "NMSU": "New Mexico State",
      "WKU": "Western Kentucky",
      "ODU": "Old Dominion",
      "ULM": "Louisiana-Monroe",
      "UL Monroe": "Louisiana-Monroe",
      "UMass": "Massachusetts",
      "UConn": "Connecticut",
      "NC State": "North Carolina State",
      "N.C. State": "North Carolina State",
      "NCSU": "North Carolina State",
      "FSU": "Florida State",
      "NDSU": "North Dakota State",
      "JMU": "James Madison",
      "SJSU": "San José State",
      "SDSU": "San Diego State",
      "UVA": "Virginia",
      "Pitt": "Pittsburgh",
      "William H. Pitt": "William H. Pitt",
      "App State": "Appalachian State",
      "Southern Miss": "Southern Mississippi",
      "Miami (OH)": "Miami (Ohio)",
      "Cal": "California",
      "Cal State": "California State",
      "Cal Poly": "California Polytechnic",
      "Sac State": "Sacramento State",
      "K-State": "Kansas State",
      "Jax State": "Jacksonville State",
      "Miss State": "Mississippi State",
      "BGSU": "Bowling Green",
      "Beats BG": "Beats Bowling Green",
      "WMU": "Western Michigan",
      "EMU": "Eastern Michigan",
      "VCU": "Virginia Commonwealth",
      "VMI": "Virginia Military Institute",
      "UIC": "Illinois-Chicago",
      "UAlbany": "University at Albany",
      "Seattle U": "Seattle University",
      "UNCG": "North Carolina-Greensboro",
      "UNC Greensboro": "North Carolina-Greensboro",
      "UNCW": "North Carolina-Wilmington",
      "UNC Wilmington": "North Carolina-Wilmington",
      "UNC Asheville": "North Carolina-Asheville",
      "UNCA": "North Carolina-Asheville",
      "UNC Charlotte": "North Carolina-Charlotte",
      "USM": "Southern Mississippi",
      "USU": "Utah State",
      "SHSU": "Sam Houston",
      "FGCU": "Florida Gulf Coast",
      "ETSU": "East Tennessee State",
      "NKU": "Northern Kentucky",
      "EKU": "Eastern Kentucky",
      "UMBC": "Maryland-Baltimore County",
      "UCSD": "California-San Diego",
      "UCSB": "California-Santa Barbara",
      "UC Irvine": "University of California, Irvine",
      "UC Riverside": "University of California, Riverside",
      "UC San Diego": "University of California, San Diego",
      "UC Santa Barbara": "University of California, Santa Barbara",
      "UC Davis": "University of California, Davis",
      "UT Arlington": "University of Texas at Arlington",
      "UT Martin": "University of Texas at Martin"
  };
  var SCHOOL_PATTERN = new RegExp("((?:https?://|www\\.)[^\\s<>\"']+|[^\\s<>\"']*/[^\\s<>\"']*|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,})|(?<![A-Za-z0-9_])(UC Santa Barbara|William H\\. Pitt|UNC Greensboro|UNC Wilmington|Southern Miss|UNC Asheville|UNC Charlotte|UC Riverside|UC San Diego|UT Arlington|Miami \\(OH\\)|Miss State|N\\.C\\. State|App State|Cal State|Jax State|Sac State|Seattle U|UC Irvine|UL Monroe|UT Martin|Beats BG|Cal Poly|NC State|UC Davis|K-State|UAlbany|UConn|UMass|BGSU|ETSU|FGCU|MTSU|NCSU|NDSU|NMSU|Pitt|SDSU|SHSU|SJSU|UCSB|UCSD|UMBC|UNCA|UNCG|UNCW|UNLV|UTEP|BYU|CMU|Cal|ECU|EKU|EMU|FAU|FIU|FSU|JMU|LSU|NIU|NKU|ODU|SMU|TCU|UAB|UIC|ULM|UNC|USC|USF|USM|USU|UVA|VCU|VMI|WKU|WMU)(?![A-Za-z0-9_])", "g");
  function expandSchoolNames(value){
    if (value == null) return value;
    return String(value).replace(SCHOOL_PATTERN, function(match, protectedText, school){
      return protectedText !== undefined ? match : SCHOOL_NAMES[school];
    });
  }

  function expandSchoolDisplay(container){
    if (!container) return;
    function skip(node){
      var parent = node.nodeType === 1 ? node : node.parentElement;
      return !parent || !!parent.closest("script,style,noscript,textarea,code,pre,[contenteditable=true]");
    }
    function fixText(node){
      if (skip(node)) return;
      var old = node.nodeValue, next = expandSchoolNames(old);
      if (old !== next) node.nodeValue = next;
    }
    function fixElement(node){
      if (skip(node)) return;
      ["alt","title","aria-label","data-t"].forEach(function(attr){
        if (!node.hasAttribute(attr)) return;
        var old = node.getAttribute(attr), next = expandSchoolNames(old);
        if (old !== next) node.setAttribute(attr,next);
      });
    }
    function scan(node){
      if (node.nodeType === 3){ fixText(node); return; }
      if (node.nodeType !== 1 || skip(node)) return;
      fixElement(node);
      var walker = document.createTreeWalker(node, 1 | 4), current;
      while ((current = walker.nextNode())){
        if (current.nodeType === 3) fixText(current); else fixElement(current);
      }
    }
    scan(container);
    if (window.MutationObserver){
      new MutationObserver(function(records){
        records.forEach(function(record){
          if (record.type === "characterData") fixText(record.target);
          else if (record.type === "attributes") fixElement(record.target);
          else Array.prototype.forEach.call(record.addedNodes,scan);
        });
      }).observe(container,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["alt","title","aria-label","data-t"]});
    }
  }
  function apply(){
    var container = document.querySelector("main") || document.body;
    expandSchoolDisplay(container);
    var title = expandSchoolNames(document.title);
    if (title !== document.title) document.title = title;
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",apply);
  else apply();
})();
