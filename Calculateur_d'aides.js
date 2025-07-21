document.addEventListener('DOMContentLoaded', function () {
    // 1. Card selection highlight
    document.querySelectorAll('.card-group').forEach(group => {
      group.addEventListener('change', function (e) {
        if (e.target.type === 'radio') {
          group.querySelectorAll('.option-card').forEach(card => card.classList.remove('selected'));
          if (e.target.closest('.option-card')) {
            e.target.closest('.option-card').classList.add('selected');
          }
          // Remove error on change
          group.classList.remove('error');
          const errorMsg = group.querySelector('.error-message');
          if (errorMsg) errorMsg.style.display = 'none';
        }
      });
    });
  
    // 2. Validation and submit
    const form = document.getElementById('calc-aides');
    if (!form) return;
    // 0. Initialize formData to collect all answers
    const formData = {};
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      let valid = true;
  
      // Validate radio groups
      form.querySelectorAll('.card-group').forEach(group => {
        const checked = group.querySelector('input[type="radio"]:checked');
        if (!checked) {
          group.classList.add('error');
          const errorMsg = group.querySelector('.error-message');
          if (errorMsg) {
            errorMsg.textContent = 'Veuillez faire un choix.';
            errorMsg.style.display = 'block';
          }
          valid = false;
        }
      });
  
      // Validate surface input
      const surfaceInput = form.querySelector('.surface-input');
      const surfaceGroup = surfaceInput.closest('section');
      const surfaceError = surfaceGroup.querySelector('.error-message');
      if (!surfaceInput.value || isNaN(surfaceInput.value) || Number(surfaceInput.value) <= 0) {
        surfaceInput.classList.add('error');
        if (surfaceError) {
          surfaceError.textContent = 'Veuillez entrer une surface valide (> 0).';
          surfaceError.style.display = 'block';
        }
        valid = false;
      }
  
      if (!valid) return;

      // Collect answers from the first step
      formData.projet = form.querySelector('input[name="projet"]:checked')?.value || '';
      formData.date_construction = form.querySelector('input[name="date_construction"]:checked')?.value || '';
      formData.surface = form.querySelector('.surface-input')?.value || '';

      // 3. Loading/Success feedback
      const btn = form.querySelector('.continue-btn');
      btn.classList.add('loading');
      btn.disabled = true;
      setTimeout(() => {
        btn.classList.remove('loading');
        btn.classList.add('success');
        setTimeout(() => {
          btn.classList.remove('success');
          btn.disabled = false;
          // After animation, check if 'Particulier' is selected
          const projetValue = form.querySelector('input[name="projet"]:checked')?.value;
          if (projetValue === 'particulier') {
            form.style.display = 'none';
            document.querySelector('.particulier-section').style.display = 'block';
            return;
          }
          // Optionally, proceed to next page or step here for Professionnel
          if (projetValue === 'professionnel') {
            form.style.display = 'none';
            const professionnelSection = document.querySelector('.professionnel-section');
            if (professionnelSection) {
              professionnelSection.style.display = 'block';
              professionnelSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
            return;
          }
        }, 1200);
      }, 1200);
    });
  
    // 4. Remove error state on input/change
    form.querySelectorAll('input').forEach(input => {
      input.addEventListener('input', function () {
        input.classList.remove('error');
        const group = input.closest('.card-group') || input.closest('section');
        if (group) {
          group.classList.remove('error');
          const errorMsg = group.querySelector('.error-message');
          if (errorMsg) errorMsg.style.display = 'none';
        }
      });
    });

    // Handle 'Previous' button in Particulier section (moved inside DOMContentLoaded)
    const particulierSection = document.querySelector('.particulier-section');
    if (particulierSection) {
      const prevBtn = particulierSection.querySelector('.previous-btn');
      if (prevBtn) {
        prevBtn.addEventListener('click', function () {
          particulierSection.style.display = 'none';
          form.style.display = 'block';
          form.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }

      // Handle submit for particulier-form
      const particulierForm = particulierSection.querySelector('.particulier-form');
      // Store selected chauffage type for later use
      let selectedChauffageType = null;
      if (particulierForm) {
        particulierForm.addEventListener('submit', function (e) {
          e.preventDefault();
          let valid = true;
          // Validate radio group
          const group = particulierForm.querySelector('.card-group');
          const checked = group.querySelector('input[type="radio"]:checked');
          if (!checked) {
            group.classList.add('error');
            const errorMsg = group.querySelector('.error-message');
            if (errorMsg) {
              errorMsg.textContent = 'Veuillez faire un choix.';
              errorMsg.style.display = 'block';
            }
            valid = false;
          }
          if (!valid) return;
          // Collect answer from this step
          formData.chauffage_type = checked.value;
          // Animate button
          const btn = particulierForm.querySelector('.continue-btn');
          btn.classList.add('loading');
          btn.disabled = true;
          setTimeout(() => {
            btn.classList.remove('loading');
            btn.classList.add('success');
            setTimeout(() => {
              btn.classList.remove('success');
              btn.disabled = false;
              // Show third section after animation
              particulierSection.style.display = 'none';
              const thirdSection = document.querySelector('.third-section');
              if (thirdSection) {
                // Update the question text dynamically
                const chauffageLabels = {
                  fioul: 'fioul',
                  electrique: 'électrique',
                  gaz: 'gaz',
                  bois: 'bois',
                  pompe: 'pompe à chaleur',
                  charbon: 'charbon'
                };
                const h2 = thirdSection.querySelector('h2');
                if (h2) {
                  const typeLabel = chauffageLabels[selectedChauffageType] || 'gaz';
                  h2.innerHTML = `Quel est le système de chauffage au <span style="text-transform:uppercase">${typeLabel}</span> installé&nbsp;?`;
                }
                thirdSection.style.display = 'block';
                thirdSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            }, 1200);
          }, 1200);
        });
        // Remove error state on input/change
        particulierForm.querySelectorAll('input').forEach(input => {
          input.addEventListener('input', function () {
            input.classList.remove('error');
            const group = input.closest('.card-group') || input.closest('section');
            if (group) {
              group.classList.remove('error');
              const errorMsg = group.querySelector('.error-message');
              if (errorMsg) errorMsg.style.display = 'none';
            }
          });
        });
      }
    }

    // Handle 'Previous' button in third section
    const thirdSection = document.querySelector('.third-section');
    if (thirdSection) {
      const prevBtn = thirdSection.querySelector('.previous-btn');
      if (prevBtn) {
        prevBtn.addEventListener('click', function () {
          thirdSection.style.display = 'none';
          particulierSection.style.display = 'block';
          particulierSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
      // Handle submit for third-form
      const thirdForm = thirdSection.querySelector('.third-form');
      if (thirdForm) {
        thirdForm.addEventListener('submit', function (e) {
          e.preventDefault();
          let valid = true;
          // Validate gas system
          const gazGroup = thirdForm.querySelectorAll('input[name="gaz_systeme"]');
          const gazChecked = Array.from(gazGroup).some(input => input.checked);
          const gazCardGroup = thirdForm.querySelectorAll('.card-group')[0];
          if (!gazChecked) {
            gazCardGroup.classList.add('error');
            const errorMsg = gazCardGroup.querySelector('.error-message');
            if (errorMsg) {
              errorMsg.textContent = 'Veuillez faire un choix.';
              errorMsg.style.display = 'block';
            }
            valid = false;
          }
          // Validate DPE
          const dpeGroup = thirdForm.querySelectorAll('input[name="dpe"]');
          const dpeChecked = Array.from(dpeGroup).some(input => input.checked);
          const dpeCardGroup = thirdForm.querySelectorAll('.card-group')[1];
          if (!dpeChecked) {
            dpeCardGroup.classList.add('error');
            const errorMsg = dpeCardGroup.querySelector('.error-message');
            if (errorMsg) {
              errorMsg.textContent = 'Veuillez faire un choix.';
              errorMsg.style.display = 'block';
            }
            valid = false;
          }
          if (!valid) return;
          // Collect answers from this step
          formData.gaz_systeme = thirdForm.querySelector('input[name="gaz_systeme"]:checked')?.value || '';
          formData.dpe = thirdForm.querySelector('input[name="dpe"]:checked')?.value || '';
          // Animate button
          const btn = thirdForm.querySelector('.continue-btn');
          btn.classList.add('loading');
          btn.disabled = true;
          setTimeout(() => {
            btn.classList.remove('loading');
            btn.classList.add('success');
            setTimeout(() => {
              btn.classList.remove('success');
              btn.disabled = false;
              // Show fourth section after animation
              thirdSection.style.display = 'none';
              const fourthSection = document.querySelector('.fourth-section');
              if (fourthSection) {
                fourthSection.style.display = 'block';
                fourthSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            }, 1200);
          }, 1200);
        });
        // Remove error state on input/change
        thirdForm.querySelectorAll('input').forEach(input => {
          input.addEventListener('input', function () {
            input.classList.remove('error');
            const group = input.closest('.card-group') || input.closest('section');
            if (group) {
              group.classList.remove('error');
              const errorMsg = group.querySelector('.error-message');
              if (errorMsg) errorMsg.style.display = 'none';
            }
          });
        });
      }
    }

    // Handle 'Previous' button in fourth section
    const fourthSection = document.querySelector('.fourth-section');
    if (fourthSection) {
      const prevBtn = fourthSection.querySelector('.previous-btn');
      if (prevBtn) {
        prevBtn.addEventListener('click', function () {
          fourthSection.style.display = 'none';
          thirdSection.style.display = 'block';
          thirdSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
      // Handle submit for fourth-form
      const fourthForm = fourthSection.querySelector('.fourth-form');
      if (fourthForm) {
        fourthForm.addEventListener('submit', function (e) {
          e.preventDefault();
          let valid = true;
          // Validate Isolation
          const isolationGroup = fourthForm.querySelectorAll('input[name="isolation"]');
          const isolationChecked = Array.from(isolationGroup).some(input => input.checked);
          const isolationCardGroup = fourthForm.querySelectorAll('.card-group')[0];
          if (!isolationChecked) {
            isolationCardGroup.classList.add('error');
            const errorMsg = isolationCardGroup.querySelector('.error-message');
            if (errorMsg) {
              errorMsg.textContent = 'Veuillez faire un choix.';
              errorMsg.style.display = 'block';
            }
            valid = false;
          }
          // Validate Pompe à Chaleur et Climatisation
          const pompeGroup = fourthForm.querySelectorAll('input[name="pompe"]');
          const pompeChecked = Array.from(pompeGroup).some(input => input.checked);
          const pompeCardGroup = fourthForm.querySelectorAll('.card-group')[1];
          if (!pompeChecked) {
            pompeCardGroup.classList.add('error');
            const errorMsg = pompeCardGroup.querySelector('.error-message');
            if (errorMsg) {
              errorMsg.textContent = 'Veuillez faire un choix.';
              errorMsg.style.display = 'block';
            }
            valid = false;
          }
          // Validate chauffage d'appoint
          const appointGroup = fourthForm.querySelectorAll('input[name="appoint"]');
          const appointChecked = Array.from(appointGroup).some(input => input.checked);
          const appointCardGroup = fourthForm.querySelectorAll('.card-group')[2];
          if (!appointChecked) {
            appointCardGroup.classList.add('error');
            const errorMsg = appointCardGroup.querySelector('.error-message');
            if (errorMsg) {
              errorMsg.textContent = 'Veuillez faire un choix.';
              errorMsg.style.display = 'block';
            }
            valid = false;
          }
          if (!valid) return;
          // Collect answers from this step
          formData.isolation = fourthForm.querySelector('input[name="isolation"]:checked')?.value || '';
          formData.pompe = fourthForm.querySelector('input[name="pompe"]:checked')?.value || '';
          formData.appoint = fourthForm.querySelector('input[name="appoint"]:checked')?.value || '';
          // Animate button
          const btn = fourthForm.querySelector('.continue-btn');
          btn.classList.add('loading');
          btn.disabled = true;
          setTimeout(() => {
            btn.classList.remove('loading');
            btn.classList.add('success');
            setTimeout(() => {
              btn.classList.remove('success');
              btn.disabled = false;
              // Show fifth section after animation
              fourthSection.style.display = 'none';
              const fifthSection = document.querySelector('.fifth-section');
              if (fifthSection) {
                fifthSection.style.display = 'block';
                fifthSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            }, 1200);
          }, 1200);
        });
        // Remove error state on input/change
        fourthForm.querySelectorAll('input').forEach(input => {
          input.addEventListener('input', function () {
            input.classList.remove('error');
            const group = input.closest('.card-group') || input.closest('section');
            if (group) {
              group.classList.remove('error');
              const errorMsg = group.querySelector('.error-message');
              if (errorMsg) errorMsg.style.display = 'none';
            }
          });
        });
      }
    }

    // Handle 'Previous' button in fifth section
    const fifthSection = document.querySelector('.fifth-section');
    if (fifthSection) {
      const prevBtn = fifthSection.querySelector('.previous-btn');
      if (prevBtn) {
        prevBtn.addEventListener('click', function () {
          fifthSection.style.display = 'none';
          fourthSection.style.display = 'block';
          fourthSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }

      // Handle submit for fifth-form
      const fifthForm = fifthSection.querySelector('.fifth-form');
      if (fifthForm) {
        fifthForm.addEventListener('submit', function (e) {
          e.preventDefault();
          let valid = true;
          // Validate project status
          const etapeGroup = fifthForm.querySelectorAll('input[name="projet_etape"]');
          const etapeChecked = Array.from(etapeGroup).some(input => input.checked);
          const etapeCardGroup = fifthForm.querySelectorAll('.card-group')[0];
          if (!etapeChecked) {
            etapeCardGroup.classList.add('error');
            const errorMsg = etapeCardGroup.querySelector('.error-message');
            if (errorMsg) {
              errorMsg.textContent = 'Veuillez faire un choix.';
              errorMsg.style.display = 'block';
            }
            valid = false;
          }
          // Validate address
          const adresseInput = document.getElementById('adresse-autocomplete');
          if (!adresseInput.value.trim()) {
            adresseInput.classList.add('error');
            const errorMsg = adresseInput.nextElementSibling;
            if (errorMsg && errorMsg.classList.contains('error-message')) {
              errorMsg.textContent = 'Veuillez entrer une adresse.';
              errorMsg.style.display = 'block';
            }
            valid = false;
          }
          // Validate statut logement
          const statutGroup = fifthForm.querySelectorAll('input[name="statut_logement"]');
          const statutChecked = Array.from(statutGroup).some(input => input.checked);
          const statutCardGroup = fifthForm.querySelectorAll('.card-group')[1];
          if (!statutChecked) {
            statutCardGroup.classList.add('error');
            const errorMsg = statutCardGroup.querySelector('.error-message');
            if (errorMsg) {
              errorMsg.textContent = 'Veuillez faire un choix.';
              errorMsg.style.display = 'block';
            }
            valid = false;
          }
          // Validate household size
          const foyerInput = document.getElementById('foyer-nb');
          if (!foyerInput.value || isNaN(foyerInput.value) || Number(foyerInput.value) < 1) {
            foyerInput.classList.add('error');
            valid = false;
          }
          if (!valid) return;
          // Collect answers from this step
          formData.foyer_nb = document.getElementById('foyer-nb')?.value || '';
          formData.adresse = document.getElementById('adresse-autocomplete')?.value || '';
          // Animate button
          const btn = fifthForm.querySelector('.continue-btn');
          btn.classList.add('loading');
          btn.disabled = true;
          setTimeout(() => {
            btn.classList.remove('loading');
            btn.classList.add('success');
            setTimeout(() => {
              btn.classList.remove('success');
              btn.disabled = false;
              // Show sixth section after animation
              fifthSection.style.display = 'none';
              const sixthSection = document.querySelector('.sixth-section');
              if (sixthSection) {
                sixthSection.style.display = 'block';
                sixthSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            }, 1200);
          }, 1200);
        });
        // Restore increment/decrement for household size
        const foyerInput = document.getElementById('foyer-nb');
        const incBtn = document.getElementById('increment-foyer');
        const decBtn = document.getElementById('decrement-foyer');
        if (foyerInput && incBtn && decBtn) {
          incBtn.addEventListener('click', function () {
            let val = parseInt(foyerInput.value, 10) || 1;
            foyerInput.value = val + 1;
          });
          decBtn.addEventListener('click', function () {
            let val = parseInt(foyerInput.value, 10) || 1;
            if (val > 1) foyerInput.value = val - 1;
          });
        }
        // Restore address autocomplete
        const adresseInput = document.getElementById('adresse-autocomplete');
        const suggestionsList = document.getElementById('adresse-suggestions');
        if (adresseInput && suggestionsList) {
          let debounceTimeout;
          adresseInput.addEventListener('input', function () {
            const query = adresseInput.value.trim();
            if (debounceTimeout) clearTimeout(debounceTimeout);
            if (query.length < 3) {
              suggestionsList.style.display = 'none';
              suggestionsList.innerHTML = '';
              return;
            }
            debounceTimeout = setTimeout(() => {
              fetch(`https://api-adresse.data.gouv.fr/search/?q=${encodeURIComponent(query)}&limit=5&autocomplete=1`)
                .then(res => res.json())
                .then(data => {
                  suggestionsList.innerHTML = '';
                  if (data && data.features && data.features.length > 0) {
                    data.features.forEach(feature => {
                      const li = document.createElement('li');
                      li.textContent = feature.properties.label;
                      li.style.cursor = 'pointer';
                      li.addEventListener('mousedown', function () {
                        adresseInput.value = feature.properties.label;
                        suggestionsList.style.display = 'none';
                      });
                      suggestionsList.appendChild(li);
                    });
                    suggestionsList.style.display = 'block';
                  } else {
                    suggestionsList.style.display = 'none';
                  }
                });
            }, 250);
          });
          // Hide suggestions on blur
          adresseInput.addEventListener('blur', function () {
            setTimeout(() => { suggestionsList.style.display = 'none'; }, 150);
          });
        }
      }
    }

    // Handle 'Previous' button in sixth section
    const sixthSection = document.querySelector('.sixth-section');
    if (sixthSection) {
      const prevBtn = sixthSection.querySelector('.previous-btn');
      if (prevBtn) {
        prevBtn.addEventListener('click', function () {
          sixthSection.style.display = 'none';
          fifthSection.style.display = 'block';
          fifthSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
      // Handle submit for sixth-form
      const sixthForm = sixthSection.querySelector('.sixth-form');
      if (sixthForm) {
        sixthForm.addEventListener('submit', function (e) {
          e.preventDefault();
          // Collect contact info fields
          formData.civilite = sixthForm.querySelector('input[name="civilite"]:checked')?.value || '';
          formData.prenom = sixthForm.querySelector('input[name="prenom"]')?.value || '';
          formData.nom = sixthForm.querySelector('input[name="nom"]')?.value || '';
          formData.email = sixthForm.querySelector('input[name="email"]')?.value || '';
          formData.telephone = sixthForm.querySelector('input[name="telephone"]')?.value || '';
          // Send all collected data to backend
          fetch('https://umod-calculator-aides-backend.onrender.com/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
          })
          .then(res => res.json())
          .then(data => {
            // Show thank you message and hide form fields
            const btn = sixthForm.querySelector('.continue-btn');
            btn.classList.add('loading');
            btn.disabled = true;
            setTimeout(() => {
              btn.classList.remove('loading');
              btn.classList.add('success');
              setTimeout(() => {
                btn.classList.remove('success');
                btn.disabled = false;
                const thankYou = document.getElementById('thank-you-message');
                if (thankYou) {
                  sixthForm.querySelectorAll('input, button, .card-group, div[style*="display:flex"], h2, p').forEach(el => {
                    if (el !== thankYou) el.style.display = 'none';
                  });
                  thankYou.style.display = 'block';
                }
              }, 1200);
            }, 1200);
          })
          .catch(err => {
            alert('Erreur lors de l\'envoi du formulaire.');
          });
        });
      }
    }

    // --- Professionnel secteur d'activité: show/hide 'Autre' input ---
    const professionnelSection = document.querySelector('.professionnel-section');
    if (professionnelSection) {
      const secteurRadios = professionnelSection.querySelectorAll('input[name="secteur"]');
      const secteurAutreInput = professionnelSection.querySelector('#secteur-autre-input');
      secteurRadios.forEach(radio => {
        radio.addEventListener('change', function () {
          if (radio.value === 'autre' && radio.checked) {
            secteurAutreInput.style.display = 'block';
            secteurAutreInput.focus();
          } else if (radio.checked) {
            secteurAutreInput.style.display = 'none';
            secteurAutreInput.value = '';
          }
        });
      });
    }

    // --- Professionnel section navigation and validation ---
    if (professionnelSection) {
      const professionnelForm = professionnelSection.querySelector('.professionnel-form');
      const precedentBtn = professionnelForm.querySelector('.previous-btn');
      const continueBtn = professionnelForm.querySelector('.continue-btn');
      const secteurRadios = professionnelForm.querySelectorAll('input[name="secteur"]');
      const secteurAutreInput = professionnelForm.querySelector('#secteur-autre-input');
      const cardGroup = professionnelForm.querySelector('.card-group');
      const errorMsg = cardGroup.querySelector('.error-message');
      // Précédent button logic
      precedentBtn.addEventListener('click', function () {
        professionnelSection.style.display = 'none';
        form.style.display = 'block';
        form.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      // Continue/submit logic
      professionnelForm.addEventListener('submit', function (e) {
        e.preventDefault();
        let valid = true;
        // Validate sector selection
        const checkedRadio = Array.from(secteurRadios).find(r => r.checked);
        if (!checkedRadio) {
          cardGroup.classList.add('error');
          if (errorMsg) {
            errorMsg.textContent = 'Veuillez sélectionner un secteur.';
            errorMsg.style.display = 'block';
          }
          valid = false;
        } else if (checkedRadio.value === 'autre') {
          if (!secteurAutreInput.value.trim()) {
            secteurAutreInput.classList.add('error');
            if (errorMsg) {
              errorMsg.textContent = 'Veuillez préciser votre secteur.';
              errorMsg.style.display = 'block';
            }
            valid = false;
          }
        }
        if (!valid) return;
        // Collect secteur
        formData.secteur = professionnelForm.querySelector('input[name="secteur"]:checked')?.value || '';
        if (formData.secteur === 'autre') {
          formData.secteur_autre = professionnelForm.querySelector('#secteur-autre-input')?.value || '';
        }
        // Animate button
        continueBtn.classList.add('loading');
        continueBtn.disabled = true;
        setTimeout(() => {
          continueBtn.classList.remove('loading');
          continueBtn.classList.add('success');
          setTimeout(() => {
            continueBtn.classList.remove('success');
            continueBtn.disabled = false;
            // Placeholder: keep section visible, or proceed to next step here
            // Show next section (professionnel-section-2)
            professionnelSection.style.display = 'none';
            const professionnelSection2 = document.querySelector('.professionnel-section-2');
            if (professionnelSection2) {
              professionnelSection2.style.display = 'block';
              professionnelSection2.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }, 1200);
        }, 1200);
      });
      // Remove error state on input/change
      secteurRadios.forEach(radio => {
        radio.addEventListener('change', function () {
          cardGroup.classList.remove('error');
          secteurAutreInput.classList.remove('error');
          if (errorMsg) errorMsg.style.display = 'none';
        });
      });
      secteurAutreInput.addEventListener('input', function () {
        secteurAutreInput.classList.remove('error');
        cardGroup.classList.remove('error');
        if (errorMsg) errorMsg.style.display = 'none';
      });
    }

    // --- Professionnel section 2 navigation ---
    const professionnelSection2 = document.querySelector('.professionnel-section-2');
    if (professionnelSection2) {
      const precedentBtn2 = professionnelSection2.querySelector('.previous-btn');
      precedentBtn2.addEventListener('click', function () {
        professionnelSection2.style.display = 'none';
        professionnelSection.style.display = 'block';
        professionnelSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    // --- Show/hide 'type-radiateur-group' in professionnel-section-2 ---
    if (professionnelSection2) {
      const radiateursRadios = professionnelSection2.querySelectorAll('input[name="radiateurs"]');
      const typeRadiateurGroup = professionnelSection2.querySelector('#type-radiateur-group');
      const typeRadiateurRadios = professionnelSection2.querySelectorAll('input[name="type_radiateur"]');
      radiateursRadios.forEach(radio => {
        radio.addEventListener('change', function () {
          if (radio.value === 'oui' && radio.checked) {
            typeRadiateurGroup.style.display = 'block';
          } else if (radio.value === 'non' && radio.checked) {
            typeRadiateurGroup.style.display = 'none';
            // Clear selection
            typeRadiateurRadios.forEach(r => { r.checked = false; r.closest('.option-card').classList.remove('selected'); });
          }
        });
      });
    }

    // --- Professionnel section 2: Continue button validation and animation ---
    if (professionnelSection2) {
      const form2 = professionnelSection2.querySelector('.professionnel-form-2');
      const continueBtn2 = form2.querySelector('.continue-btn');
      const chauffageRadios = form2.querySelectorAll('input[name="chauffage_pro"]');
      const chauffageCardGroup = form2.querySelectorAll('.card-group')[0];
      const chauffageError = chauffageCardGroup.querySelector('.error-message');
      const radiateursRadios = form2.querySelectorAll('input[name="radiateurs"]');
      const radiateursCardGroup = form2.querySelectorAll('.card-group')[1];
      const radiateursError = radiateursCardGroup.querySelector('.error-message');
      const typeRadiateurGroup = form2.querySelector('#type-radiateur-group');
      const typeRadiateurRadios = form2.querySelectorAll('input[name="type_radiateur"]');
      const typeRadiateurError = typeRadiateurGroup.querySelector('.error-message');

      form2.addEventListener('submit', function(e) {
        e.preventDefault();
        let valid = true;
        // Validate heating type
        const chauffageChecked = Array.from(chauffageRadios).some(r => r.checked);
        if (!chauffageChecked) {
          chauffageCardGroup.classList.add('error');
          if (chauffageError) {
            chauffageError.textContent = 'Veuillez sélectionner un mode de chauffage.';
            chauffageError.style.display = 'block';
          }
          valid = false;
        }
        // Validate radiateurs
        const radiateursChecked = Array.from(radiateursRadios).some(r => r.checked);
        const radiateursOui = Array.from(radiateursRadios).find(r => r.value === 'oui' && r.checked);
        if (!radiateursChecked) {
          radiateursCardGroup.classList.add('error');
          if (radiateursError) {
            radiateursError.textContent = 'Veuillez indiquer si vous avez des radiateurs.';
            radiateursError.style.display = 'block';
          }
          valid = false;
        }
        // Validate type radiateur if needed
        if (radiateursOui && typeRadiateurGroup.style.display !== 'none') {
          const typeRadiateurChecked = Array.from(typeRadiateurRadios).some(r => r.checked);
          if (!typeRadiateurChecked) {
            typeRadiateurGroup.classList.add('error');
            if (typeRadiateurError) {
              typeRadiateurError.textContent = 'Veuillez sélectionner un type de radiateur.';
              typeRadiateurError.style.display = 'block';
            }
            valid = false;
          }
        }
        if (!valid) return;
        // Collect chauffage, radiateurs, type_radiateur
        formData.chauffage_pro = form2.querySelector('input[name="chauffage_pro"]:checked')?.value || '';
        formData.radiateurs = form2.querySelector('input[name="radiateurs"]:checked')?.value || '';
        if (formData.radiateurs === 'oui') {
          formData.type_radiateur = form2.querySelector('input[name="type_radiateur"]:checked')?.value || '';
        } else {
          formData.type_radiateur = '';
        }
        // Animate button
        continueBtn2.classList.add('loading');
        continueBtn2.disabled = true;
        setTimeout(() => {
          continueBtn2.classList.remove('loading');
          continueBtn2.classList.add('success');
          setTimeout(() => {
            continueBtn2.classList.remove('success');
            continueBtn2.disabled = false;
            // Placeholder: stay on section or proceed to next step
            // Show next section (professionnel-section-3)
            professionnelSection2.style.display = 'none';
            const professionnelSection3 = document.querySelector('.professionnel-section-3');
            if (professionnelSection3) {
              professionnelSection3.style.display = 'block';
              professionnelSection3.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }, 1200);
        }, 1200);
      });
      // Remove error state on input/change
      chauffageRadios.forEach(radio => {
        radio.addEventListener('change', function () {
          chauffageCardGroup.classList.remove('error');
          if (chauffageError) chauffageError.style.display = 'none';
        });
      });
      radiateursRadios.forEach(radio => {
        radio.addEventListener('change', function () {
          radiateursCardGroup.classList.remove('error');
          if (radiateursError) radiateursError.style.display = 'none';
        });
      });
      typeRadiateurRadios.forEach(radio => {
        radio.addEventListener('change', function () {
          typeRadiateurGroup.classList.remove('error');
          if (typeRadiateurError) typeRadiateurError.style.display = 'none';
        });
      });
    }

    // --- Professionnel section 3 navigation ---
    const professionnelSection3 = document.querySelector('.professionnel-section-3');
    if (professionnelSection3) {
      const precedentBtn3 = professionnelSection3.querySelector('.previous-btn');
      precedentBtn3.addEventListener('click', function () {
        professionnelSection3.style.display = 'none';
        professionnelSection2.style.display = 'block';
        professionnelSection2.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    // --- Professionnel section 3: Continue button validation and animation ---
    if (professionnelSection3) {
      const form3 = professionnelSection3.querySelector('.professionnel-form-3');
      if (form3) {
        const continueBtn3 = form3.querySelector('.continue-btn');
        const luminaireRadios = form3.querySelectorAll('input[name="luminaire"]');
        const luminaireCardGroup = form3.querySelector('.card-group');
        const luminaireError = luminaireCardGroup.querySelector('.error-message');
        const luminaireAutreInput = form3.querySelector('#luminaire-autre-input');

        form3.addEventListener('submit', function(e) {
          e.preventDefault();
          let valid = true;
          // Validate luminaire selection
          const checkedRadio = Array.from(luminaireRadios).find(r => r.checked);
          if (!checkedRadio) {
            luminaireCardGroup.classList.add('error');
            if (luminaireError) {
              luminaireError.textContent = 'Veuillez sélectionner un type de luminaire.';
              luminaireError.style.display = 'block';
            }
            valid = false;
          } else if (checkedRadio.value === 'autre') {
            if (!luminaireAutreInput.value.trim()) {
              luminaireAutreInput.classList.add('error');
              if (luminaireError) {
                luminaireError.textContent = 'Veuillez préciser le type de luminaire.';
                luminaireError.style.display = 'block';
              }
              valid = false;
            }
          }
          if (!valid) return;
          // Collect luminaire
          formData.luminaire = form3.querySelector('input[name="luminaire"]:checked')?.value || '';
          if (formData.luminaire === 'autre') {
            formData.luminaire_autre = form3.querySelector('#luminaire-autre-input')?.value || '';
          } else {
            formData.luminaire_autre = '';
          }
          // Animate button
          continueBtn3.classList.add('loading');
          continueBtn3.disabled = true;
          setTimeout(() => {
            continueBtn3.classList.remove('loading');
            continueBtn3.classList.add('success');
            setTimeout(() => {
              continueBtn3.classList.remove('success');
              continueBtn3.disabled = false;
              // Show next section (professionnel-section-4)
              professionnelSection3.style.display = 'none';
              const professionnelSection4 = document.querySelector('.professionnel-section-4');
              if (professionnelSection4) {
                professionnelSection4.style.display = 'block';
                professionnelSection4.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            }, 1200);
          }, 1200);
        });
        // Remove error state on input/change
        luminaireRadios.forEach(radio => {
          radio.addEventListener('change', function () {
            luminaireCardGroup.classList.remove('error');
            luminaireAutreInput.classList.remove('error');
            if (luminaireError) luminaireError.style.display = 'none';
          });
        });
        luminaireAutreInput.addEventListener('input', function () {
          luminaireAutreInput.classList.remove('error');
          luminaireCardGroup.classList.remove('error');
          if (luminaireError) luminaireError.style.display = 'none';
        });
        // Show/hide 'Autre' input for luminaire
        luminaireRadios.forEach(radio => {
          radio.addEventListener('change', function () {
            if (radio.value === 'autre' && radio.checked) {
              luminaireAutreInput.style.display = 'block';
              luminaireAutreInput.focus();
            } else if (radio.checked) {
              luminaireAutreInput.style.display = 'none';
              luminaireAutreInput.value = '';
            }
          });
        });
      }
    }

    // --- Professionnel section 4 navigation ---
    const professionnelSection4 = document.querySelector('.professionnel-section-4');
    if (professionnelSection4) {
      const precedentBtn4 = professionnelSection4.querySelector('.previous-btn');
      precedentBtn4.addEventListener('click', function () {
        professionnelSection4.style.display = 'none';
        professionnelSection3.style.display = 'block';
        professionnelSection3.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    // --- Professionnel section 4: Continue button validation and animation ---
    if (professionnelSection4) {
      const form4 = professionnelSection4.querySelector('.professionnel-form-4');
      const continueBtn4 = form4.querySelector('.continue-btn');
      const etudePrixRadios = form4.querySelectorAll('input[name="etude_prix"]');
      const etudePrixCardGroup = form4.querySelectorAll('.card-group')[0];
      const etudePrixError = etudePrixCardGroup.querySelector('.error-message');
      const operationCeeRadios = form4.querySelectorAll('input[name="operation_cee"]');
      const operationCeeCardGroup = form4.querySelectorAll('.card-group')[1];
      const operationCeeError = operationCeeCardGroup.querySelector('.error-message');

      form4.addEventListener('submit', function(e) {
        e.preventDefault();
        let valid = true;
        // Validate etude_prix
        const etudePrixChecked = Array.from(etudePrixRadios).some(r => r.checked);
        if (!etudePrixChecked) {
          etudePrixCardGroup.classList.add('error');
          if (etudePrixError) {
            etudePrixError.textContent = 'Veuillez faire un choix.';
            etudePrixError.style.display = 'block';
          }
          valid = false;
        }
        // Validate operation_cee
        const operationCeeChecked = Array.from(operationCeeRadios).some(r => r.checked);
        if (!operationCeeChecked) {
          operationCeeCardGroup.classList.add('error');
          if (operationCeeError) {
            operationCeeError.textContent = 'Veuillez faire un choix.';
            operationCeeError.style.display = 'block';
          }
          valid = false;
        }
        if (!valid) return;
        // Collect etude_prix and operation_cee
        formData.etude_prix = form4.querySelector('input[name="etude_prix"]:checked')?.value || '';
        formData.operation_cee = form4.querySelector('input[name="operation_cee"]:checked')?.value || '';
        // Animate button
        continueBtn4.classList.add('loading');
        continueBtn4.disabled = true;
        setTimeout(() => {
          continueBtn4.classList.remove('loading');
          continueBtn4.classList.add('success');
          setTimeout(() => {
            continueBtn4.classList.remove('success');
            continueBtn4.disabled = false;
            // Show next section (professionnel-section-5)
            professionnelSection4.style.display = 'none';
            const professionnelSection5 = document.querySelector('.professionnel-section-5');
            if (professionnelSection5) {
              professionnelSection5.style.display = 'block';
              professionnelSection5.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }, 1200);
        }, 1200);
      });
      // Remove error state on input/change
      etudePrixRadios.forEach(radio => {
        radio.addEventListener('change', function () {
          etudePrixCardGroup.classList.remove('error');
          if (etudePrixError) etudePrixError.style.display = 'none';
        });
      });
      operationCeeRadios.forEach(radio => {
        radio.addEventListener('change', function () {
          operationCeeCardGroup.classList.remove('error');
          if (operationCeeError) operationCeeError.style.display = 'none';
        });
      });
    }

    // --- Professionnel section 5 navigation ---
    const professionnelSection5 = document.querySelector('.professionnel-section-5');
    if (professionnelSection5) {
      const precedentBtn5 = professionnelSection5.querySelector('.previous-btn');
      precedentBtn5.addEventListener('click', function () {
        professionnelSection5.style.display = 'none';
        professionnelSection4.style.display = 'block';
        professionnelSection4.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    // --- Professionnel section 5: Envoyer button validation and thank you logic ---
    if (professionnelSection5) {
      const form5 = professionnelSection5.querySelector('.professionnel-form-5');
      const envoyerBtn = form5.querySelector('.continue-btn');
      const civiliteRadios = form5.querySelectorAll('input[name="civilite_pro"]');
      const prenomInput = form5.querySelector('input[name="prenom_pro"]');
      const nomInput = form5.querySelector('input[name="nom_pro"]');
      const emailInput = form5.querySelector('input[name="email_pro"]');
      const telInput = form5.querySelector('input[name="telephone_pro"]');
      const thankYou = form5.querySelector('#thank-you-message-pro');

      form5.addEventListener('submit', function(e) {
        e.preventDefault();
        let valid = true;
        // Validate civilité
        const civiliteChecked = Array.from(civiliteRadios).some(r => r.checked);
        if (!civiliteChecked) {
          civiliteRadios.forEach(r => r.closest('.option-card').classList.add('error'));
          valid = false;
        }
        // Validate prénom
        if (!prenomInput.value.trim()) {
          prenomInput.classList.add('error');
          valid = false;
        }
        // Validate nom
        if (!nomInput.value.trim()) {
          nomInput.classList.add('error');
          valid = false;
        }
        // Validate email (simple regex)
        if (!/^\S+@\S+\.\S+$/.test(emailInput.value.trim())) {
          emailInput.classList.add('error');
          valid = false;
        }
        // Validate téléphone (at least 8 digits)
        if (!/^\d{8,}$/.test(telInput.value.replace(/\D/g, ''))) {
          telInput.classList.add('error');
          valid = false;
        }
        if (!valid) return;
        // Collect contact info
        formData.civilite_pro = form5.querySelector('input[name="civilite_pro"]:checked')?.value || '';
        formData.prenom_pro = form5.querySelector('input[name="prenom_pro"]')?.value || '';
        formData.nom_pro = form5.querySelector('input[name="nom_pro"]')?.value || '';
        formData.email_pro = form5.querySelector('input[name="email_pro"]')?.value || '';
        formData.telephone_pro = form5.querySelector('input[name="telephone_pro"]')?.value || '';
        // Send all collected data to backend
        envoyerBtn.classList.add('loading');
        envoyerBtn.disabled = true;
        fetch('https://umod-calculator-aides-backend.onrender.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        })
        .then(res => res.json())
        .then(data => {
          setTimeout(() => {
            envoyerBtn.classList.remove('loading');
            envoyerBtn.classList.add('success');
            setTimeout(() => {
              envoyerBtn.classList.remove('success');
              envoyerBtn.disabled = false;
              // Hide form fields and show thank you message
              form5.querySelectorAll('input, button, .card-group, div[style*="display:flex"], h2').forEach(el => {
                if (el !== thankYou) el.style.display = 'none';
              });
              thankYou.style.display = 'block';
            }, 1200);
          }, 1200);
        })
        .catch(err => {
          envoyerBtn.classList.remove('loading');
          envoyerBtn.disabled = false;
          alert('Erreur lors de l\'envoi du formulaire.');
        });
      });
      // Remove error state on input/change
      civiliteRadios.forEach(radio => {
        radio.addEventListener('change', function () {
          civiliteRadios.forEach(r => r.closest('.option-card').classList.remove('error'));
        });
      });
      [prenomInput, nomInput, emailInput, telInput].forEach(input => {
        input.addEventListener('input', function () {
          input.classList.remove('error');
        });
      });
    }
});